const userService = require('../services/user.service');
const handle = require('../utils/handle');

module.exports = {
  me: handle((req) => userService.getProfile(req.user.id)),
  update: handle((req) => userService.updateProfile(req.user.id, req.body)),
  stats: handle((req) => userService.getStats(req.user.id)),
};