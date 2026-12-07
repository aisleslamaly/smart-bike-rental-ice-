const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/stations', require('./station.routes'));
router.use('/bikes', require('./bike.routes'));
router.use('/rentals', require('./rental.routes'));
router.use('/reports', require('./report.routes'));
router.use('/admin', require('./admin.routes'));

module.exports = router;
