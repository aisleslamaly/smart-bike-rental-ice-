const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/report.controller');

router.post('/', authenticate, ctrl.create);                   // any logged-in user
router.get('/', authenticate, authorize('admin'), ctrl.list);  // admin only

module.exports = router;
