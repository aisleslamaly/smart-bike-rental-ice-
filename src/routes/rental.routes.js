const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const ctrl = require('../controllers/rental.controller');

router.get('/history', authenticate, ctrl.history);   // must stay above '/:id/...' routes
router.post('/:id/end', authenticate, ctrl.end);

module.exports = router;
