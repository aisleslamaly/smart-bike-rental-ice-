const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// POST /reports - a rider reports a damaged bike. Body: { bike_id, description, photo_url? }
async function createReport(userId, body) {
  const bikeId = Number(body.bike_id);
  const description = body.description ?? body.report_description;
  if (!Number.isInteger(bikeId) || bikeId <= 0) throw new HttpError(400, 'bike_id must be a positive integer');
  if (typeof description !== 'string' || description.trim().length < 3) {
    throw new HttpError(400, 'description is required (at least 3 characters)');
  }

  const bike = await pool.query('SELECT 1 FROM bikes WHERE bike_id = $1', [bikeId]);
  if (!bike.rowCount) throw new HttpError(404, 'Bike not found');

  const { rows } = await pool.query(
    `INSERT INTO damage_reports (user_id, bike_id, report_description, photo_url, report_date)
     VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
    [userId, bikeId, description.trim(), body.photo_url || null]);
  return rows[0];
}

// GET /reports - admin: all reports, newest first. Optional ?status=
async function listReports(status) {
  const params = [];
  let where = '';
  if (status) {
    params.push(String(status));
    where = 'WHERE LOWER(d.report_status) = LOWER($1)';
  }
  const { rows } = await pool.query(
    `SELECT d.report_id, d.bike_id, b.bike_number, d.user_id, u.email AS reported_by,
            d.report_description, d.photo_url, d.report_status, d.report_date
       FROM damage_reports d
       JOIN bikes b ON b.bike_id = d.bike_id
       JOIN users u ON u.user_id = d.user_id
       ${where}
      ORDER BY d.report_date DESC NULLS LAST, d.report_id DESC`, params);
  return rows;
}

// GET /admin/stats - fleet statistics.
async function fleetStats() {
  const [bikes, totals, rentals, reports] = await Promise.all([
    pool.query(`SELECT bike_status AS status, COUNT(*)::int AS count
                  FROM bikes GROUP BY bike_status ORDER BY bike_status`),
    pool.query(`SELECT (SELECT COUNT(*) FROM bikes)::int                      AS total_bikes,
                       (SELECT COUNT(*) FROM stations)::int                   AS total_stations,
                       (SELECT COUNT(*) FROM users)::int                      AS total_users,
                       (SELECT COUNT(*) FROM users WHERE role = 'rider')::int AS total_riders`),
    pool.query(`SELECT COUNT(*)::int                                 AS total_rentals,
                       COUNT(*) FILTER (WHERE end_time IS NULL)::int AS active_rentals,
                       COALESCE(SUM(distance_km), 0)::float          AS total_distance_km,
                       COALESCE(SUM(co2_saved_g), 0)::float          AS total_co2_saved_g,
                       COALESCE(SUM(calories_burned), 0)::float      AS total_calories_burned
                  FROM rentals`),
    pool.query(`SELECT report_status AS status, COUNT(*)::int AS count
                  FROM damage_reports GROUP BY report_status ORDER BY report_status`),
  ]);

  return {
    ...totals.rows[0],
    bikes_by_status: Object.fromEntries(bikes.rows.map((r) => [r.status, r.count])),
    ...rentals.rows[0],
    total_reports: reports.rows.reduce((n, r) => n + r.count, 0),
    reports_by_status: Object.fromEntries(reports.rows.map((r) => [r.status, r.count])),
  };
}

module.exports = { createReport, listReports, fleetStats };
