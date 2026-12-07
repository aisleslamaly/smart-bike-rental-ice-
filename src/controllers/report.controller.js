const reportService = require('../services/report.service');

async function create(req, res, next) {
  try { res.status(201).json(await reportService.createReport(req.user.id, req.body || {})); }
  catch (err) { next(err); }
}

async function list(req, res, next) {
  try { res.json(await reportService.listReports(req.query.status)); }
  catch (err) { next(err); }
}

async function adminStats(req, res, next) {
  try { res.json(await reportService.fleetStats()); }
  catch (err) { next(err); }
}

module.exports = { create, list, adminStats };
