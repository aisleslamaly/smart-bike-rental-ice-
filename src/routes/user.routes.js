const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const ctrl = require('../controllers/user.controller');

router.get('/me', authenticate, ctrl.me);
router.patch('/me', authenticate, ctrl.update);
router.get('/me/stats', authenticate, ctrl.stats);

module.exports = router;