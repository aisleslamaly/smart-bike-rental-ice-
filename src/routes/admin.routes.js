const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/report.controller');

router.get('/stats', authenticate, authorize('admin'), ctrl.adminStats);

module.exports = router;
