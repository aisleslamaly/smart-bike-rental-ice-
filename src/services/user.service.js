const pool = require('../config/db');

function fail(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function getProfile(userId) {
  const { rows } = await pool.query(
    'SELECT user_id, name, email, phone_number, role FROM users WHERE user_id = $1',
    [userId]
  );
  if (!rows[0]) throw fail(404, 'User not found');
  return rows[0];
}

async function updateProfile(userId, { name, phone_number }) {
  if (name === undefined && phone_number === undefined)
    throw fail(400, 'Provide name or phone_number');
  const { rows } = await pool.query(
    `UPDATE users
     SET name = COALESCE($2, name), phone_number = COALESCE($3, phone_number)
     WHERE user_id = $1
     RETURNING user_id, name, email, phone_number, role`,
    [userId, name ?? null, phone_number ?? null]
  );
  if (!rows[0]) throw fail(404, 'User not found');
  return rows[0];
}

async function getStats(userId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS rides,
            COALESCE(SUM(distance_km), 0)::float AS total_km,
            COALESCE(SUM(co2_saved_g), 0)::float AS total_co2_saved_g,
            COALESCE(SUM(calories_burned), 0)::float AS total_calories
     FROM rentals
     WHERE user_id = $1 AND end_time IS NOT NULL`,
    [userId]
  );
  return rows[0];
}

module.exports = { getProfile, updateProfile, getStats };