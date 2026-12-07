const QRCode = require('qrcode');
const crypto = require('crypto');
const pool = require('../config/db');

function fail(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// qr_code is the unlock secret, so it is never returned by list/location
const PUBLIC_COLS = `bike_id, station_id, bike_number, bike_type, model, battery_level,
  bike_status, price_per_minute, lock_state, lat, lng, location_updated_at`;

async function list({ status, station_id, type }) {
  const where = [];
  const values = [];
  if (status) { values.push(status.toLowerCase()); where.push(`LOWER(bike_status) = $${values.length}`); }
  if (station_id) { values.push(station_id); where.push(`station_id = $${values.length}`); }
  if (type) { values.push(type); where.push(`bike_type = $${values.length}`); }
  const sql = `SELECT ${PUBLIC_COLS} FROM bikes
               ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY bike_id`;
  return (await pool.query(sql, values)).rows;
}

async function create({ bike_number, bike_type, model, station_id, battery_level, price_per_minute }) {
  if (!bike_number || !bike_type || !model)
    throw fail(400, 'bike_number, bike_type and model are required');
  const payload = `QR-${bike_number}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const qrDataUrl = await QRCode.toDataURL(payload);
  try {
    const { rows } = await pool.query(
      `INSERT INTO bikes (bike_number, bike_type, model, station_id, battery_level,
                          price_per_minute, bike_status, qr_code, qr_data_url)
       VALUES ($1, $2, $3, $4, $5, $6, 'available', $7, $8)
       RETURNING ${PUBLIC_COLS}, qr_code AS qr_payload, qr_data_url`,
      [bike_number, bike_type, model, station_id ?? null, battery_level ?? 100,
       price_per_minute ?? null, payload, qrDataUrl]
    );
    return rows[0];
  } catch (err) {
    if (err.code === '23503') throw fail(404, 'Station not found');
    if (err.code === '23505') throw fail(409, 'Bike already exists');
    throw err;
  }
}

async function setStatus(bikeId, status) {
  const allowed = ['available', 'maintenance'];
  if (!status || !allowed.includes(status.toLowerCase()))
    throw fail(400, `status must be one of: ${allowed.join(', ')}`);
  const current = await pool.query('SELECT bike_status FROM bikes WHERE bike_id = $1', [bikeId]);
  if (!current.rows[0]) throw fail(404, 'Bike not found');
  if ((current.rows[0].bike_status || '').toLowerCase() === 'rented')
    throw fail(409, 'Bike is currently rented');
  const { rows } = await pool.query(
    `UPDATE bikes SET bike_status = $2 WHERE bike_id = $1 RETURNING ${PUBLIC_COLS}`,
    [bikeId, status.toLowerCase()]
  );
  return rows[0];
}

async function unlockAndStartTrip(bikeId, userId, qrPayload) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bike = (await client.query('SELECT * FROM bikes WHERE bike_id = $1 FOR UPDATE', [bikeId])).rows[0];
    if (!bike) throw fail(404, 'Bike not found');
    if (!qrPayload || bike.qr_code !== qrPayload) throw fail(400, 'Invalid or expired QR code');
    if ((bike.bike_status || '').toLowerCase() !== 'available')
      throw fail(409, `Bike is ${bike.bike_status}`);
    const active = await client.query(
      'SELECT 1 FROM rentals WHERE user_id = $1 AND end_time IS NULL', [userId]);
    if (active.rowCount) throw fail(409, 'You already have an active rental');

    await client.query(
      `UPDATE bikes SET bike_status = 'rented', lock_state = 'UNLOCKED', station_id = NULL
       WHERE bike_id = $1`, [bikeId]);
    const rental = await client.query(
      `INSERT INTO rentals (user_id, bike_id, start_station_id)
       VALUES ($1, $2, $3) RETURNING *`, [userId, bikeId, bike.station_id]);
    await client.query('COMMIT');
    return { rental: rental.rows[0], lock: { command: 'UNLOCK', lock_state: 'UNLOCKED' } };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getLockStatus(bikeId) {
  const { rows } = await pool.query('SELECT bike_id, lock_state FROM bikes WHERE bike_id = $1', [bikeId]);
  if (!rows[0]) throw fail(404, 'Bike not found');
  return { ...rows[0], command: rows[0].lock_state === 'UNLOCKED' ? 'unlock' : 'lock' };
}

async function updateLocation(bikeId, { lat, lng }) {
  if (typeof lat !== 'number' || typeof lng !== 'number')
    throw fail(400, 'lat and lng must be numbers');
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) throw fail(400, 'Out of range');
  const { rows } = await pool.query(
    `UPDATE bikes SET lat = $2, lng = $3, location_updated_at = NOW()
     WHERE bike_id = $1 RETURNING bike_id, lat, lng, location_updated_at`,
    [bikeId, lat, lng]);
  if (!rows[0]) throw fail(404, 'Bike not found');
  return rows[0];
}

async function getLocation(bikeId) {
  const { rows } = await pool.query(
    'SELECT bike_id, lat, lng, location_updated_at FROM bikes WHERE bike_id = $1', [bikeId]);
  if (!rows[0]) throw fail(404, 'Bike not found');
  return rows[0];
}

module.exports = { list, create, setStatus, unlockAndStartTrip, getLockStatus, updateLocation, getLocation };