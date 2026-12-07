const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const deviceAuthModule = require('../middleware/deviceAuth');
const deviceAuth = deviceAuthModule.deviceAuth || deviceAuthModule;
const ctrl = require('../controllers/bike.controller');

router.get('/', authenticate, ctrl.list);
router.post('/', authenticate, authorize('admin'), ctrl.create);
router.patch('/:id/status', authenticate, authorize('admin'), ctrl.setStatus);
router.post('/:id/unlock', authenticate, authorize('rider'), ctrl.unlock);
router.get('/:id/lock-status', deviceAuth, ctrl.lockStatus);
router.post('/:id/location', deviceAuth, ctrl.reportLocation);
router.get('/:id/location', authenticate, ctrl.getLocation);

module.exports = router;