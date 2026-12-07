const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { rideDistanceKm, sustainability } = require('../utils/sustainability');

// POST /rentals/:id/end - the mirror of unlockAndStartTrip.
// One transaction: close the rental, compute distance/CO2/kcal, dock and lock the bike.
async function endRental(rentalId, user, endStationId) {
  if (!Number.isInteger(endStationId) || endStationId <= 0) {
    throw new HttpError(400, 'end_station_id must be a positive integer');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const rental = (await client.query(
      'SELECT * FROM rentals WHERE rental_id = $1 FOR UPDATE', [rentalId])).rows[0];
    if (!rental) throw new HttpError(404, 'Rental not found');
    if (Number(rental.user_id) !== Number(user.id) && user.role !== 'admin') {
      throw new HttpError(403, 'This rental belongs to another user');
    }
    if (rental.end_time) throw new HttpError(409, 'Rental already ended');

    const endStation = (await client.query(
      `SELECT station_id, latitude::float AS lat, longitude::float AS lng, capacity, is_return_eligible
         FROM stations WHERE station_id = $1 FOR UPDATE`, [endStationId])).rows[0];
    if (!endStation) throw new HttpError(404, 'End station not found');
    if (endStation.is_return_eligible === false) {
      throw new HttpError(409, 'This station does not accept returns');
    }

    const docked = (await client.query(
      'SELECT COUNT(*)::int AS n FROM bikes WHERE station_id = $1', [endStationId])).rows[0].n;
    if (endStation.capacity != null && docked >= endStation.capacity) {
      throw new HttpError(409, 'Station is full');
    }

    const startStation = rental.start_station_id ? (await client.query(
      `SELECT latitude::float AS lat, longitude::float AS lng
         FROM stations WHERE station_id = $1`, [rental.start_station_id])).rows[0] : null;

    // Last GPS point the bike reported during this ride (if any).
    const bike = (await client.query(
      `SELECT lat::float AS lat, lng::float AS lng, location_updated_at
         FROM bikes WHERE bike_id = $1 FOR UPDATE`, [rental.bike_id])).rows[0];
    const lastGps = bike && bike.location_updated_at && bike.location_updated_at >= rental.start_time
      ? { lat: bike.lat, lng: bike.lng } : null;

    const now = new Date();
    const minutes = (now - new Date(rental.start_time)) / 60000;
    const start = startStation || lastGps || endStation;
    const distanceKm = rideDistanceKm(start, lastGps, endStation, minutes);
    const { co2_saved_g, calories_burned } = sustainability(distanceKm);

    const updated = (await client.query(
      `UPDATE rentals
          SET end_time = $2, end_station_id = $3,
              distance_km = $4, co2_saved_g = $5, calories_burned = $6
        WHERE rental_id = $1
        RETURNING rental_id, user_id, bike_id, start_station_id, end_station_id,
                  start_time, end_time,
                  ROUND(EXTRACT(EPOCH FROM (end_time - start_time)) / 60, 1)::float AS duration_min,
                  distance_km::float, co2_saved_g::float, calories_burned::float`,
      [rentalId, now, endStationId, distanceKm, co2_saved_g, calories_burned])).rows[0];

    await client.query(
      `UPDATE bikes
          SET bike_status = 'available', lock_state = 'LOCKED', station_id = $2,
              lat = $3, lng = $4, location_updated_at = NOW()
        WHERE bike_id = $1`,
      [rental.bike_id, endStationId, endStation.lat, endStation.lng]);

    await client.query('COMMIT');
    return { rental: updated, lock: { command: 'LOCK' } };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// GET /rentals/history - the logged-in rider's rides, newest first.
async function history(userId) {
  const { rows } = await pool.query(
    `SELECT r.rental_id, r.bike_id, b.bike_number,
            r.start_station_id, ss.station_name AS start_station,
            r.end_station_id,   es.station_name AS end_station,
            r.start_time, r.end_time,
            ROUND(EXTRACT(EPOCH FROM (COALESCE(r.end_time, NOW()) - r.start_time)) / 60, 1)::float AS duration_min,
            r.distance_km::float, r.co2_saved_g::float, r.calories_burned::float,
            (r.end_time IS NULL) AS is_active
       FROM rentals r
       JOIN bikes b          ON b.bike_id = r.bike_id
       LEFT JOIN stations ss ON ss.station_id = r.start_station_id
       LEFT JOIN stations es ON es.station_id = r.end_station_id
      WHERE r.user_id = $1
      ORDER BY r.start_time DESC`, [userId]);
  return rows;
}

// Totals over finished rides (spare helper for /users/me/stats).
async function userStats(userId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int                            AS total_rides,
            COALESCE(SUM(distance_km), 0)::float     AS total_distance_km,
            COALESCE(SUM(co2_saved_g), 0)::float     AS total_co2_saved_g,
            COALESCE(SUM(calories_burned), 0)::float AS total_calories_burned
       FROM rentals
      WHERE user_id = $1 AND end_time IS NOT NULL`, [userId]);
  return rows[0];
}

module.exports = { endRental, history, userStats };
