const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

function fail(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

async function register({ name, email, password, phone_number }) {
  if (!name || !email || !password) throw fail(400, 'name, email and password are required');
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, phone_number, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, name, email, role`,
      [name, email, phone_number || null, hash]
    );
    return rows[0];
  } catch (err) {
    if (err.code === '23505') throw fail(409, 'Email already registered');
    throw err;
  }
}

async function login({ email, password }) {
  if (!email || !password) throw fail(400, 'email and password are required');
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    throw fail(401, 'Invalid email or password');
  const token = jwt.sign({ sub: user.user_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  return { token };
}

module.exports = { register, login };