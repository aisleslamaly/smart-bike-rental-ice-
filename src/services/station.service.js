const pool = require('../config/db');

function fail(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function listWithOccupancy() {
  const { rows } = await pool.query(
    `SELECT s.station_id, s.station_name, s.latitude, s.longitude, s.capacity,
            s.station_status,
            COUNT(b.bike_id) FILTER (WHERE LOWER(b.bike_status) = 'available')::int AS available_bikes
     FROM stations s
     LEFT JOIN bikes b ON b.station_id = s.station_id
     GROUP BY s.station_id
     ORDER BY s.station_id`
  );
  return rows;
}

async function create({ station_name, latitude, longitude, capacity }) {
  if (!station_name || latitude == null || longitude == null || capacity == null)
    throw fail(400, 'station_name, latitude, longitude and capacity are required');
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180)
    throw fail(400, 'Latitude or longitude out of range');
  if (!Number.isInteger(capacity) || capacity <= 0)
    throw fail(400, 'capacity must be a positive integer');
  const { rows } = await pool.query(
    `INSERT INTO stations (station_name, latitude, longitude, capacity)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [station_name, latitude, longitude, capacity]
  );
  return rows[0];
}

module.exports = { listWithOccupancy, create };