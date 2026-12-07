const rentalService = require('../services/rental.service');

async function end(req, res, next) {
  try {
    const rentalId = Number(req.params.id);
    const endStationId = Number((req.body || {}).end_station_id);
    res.json(await rentalService.endRental(rentalId, req.user, endStationId));
  } catch (err) { next(err); }
}

async function history(req, res, next) {
  try { res.json(await rentalService.history(req.user.id)); }
  catch (err) { next(err); }
}

async function myStats(req, res, next) {
  try { res.json(await rentalService.userStats(req.user.id)); }
  catch (err) { next(err); }
}

module.exports = { end, history, myStats };
