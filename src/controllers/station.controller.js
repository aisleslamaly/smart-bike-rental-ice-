const stationService = require('../services/station.service');
const handle = require('../utils/handle');

module.exports = {
  list: handle(() => stationService.listWithOccupancy()),
  create: handle((req) => stationService.create(req.body), 201),
};