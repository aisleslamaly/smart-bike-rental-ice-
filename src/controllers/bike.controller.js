const svc = require('../services/bike.service');
const handle = require('../utils/handle');

module.exports = {
  list: handle((req) => svc.list(req.query)),
  create: handle((req) => svc.create(req.body), 201),
  setStatus: handle((req) => svc.setStatus(req.params.id, req.body.status)),
  unlock: handle((req) => svc.unlockAndStartTrip(req.params.id, req.user.id, req.body.qr_payload), 201),
  lockStatus: handle((req) => svc.getLockStatus(req.params.id)),
  reportLocation: handle((req) => svc.updateLocation(req.params.id, req.body)),
  getLocation: handle((req) => svc.getLocation(req.params.id)),
};