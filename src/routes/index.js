const express = require('express');
const router = express.Router();

// temporary test route, we will mount the real routers here later
router.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = router;
router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/stations', require('./station.routes'));
router.use('/bikes', require('./bike.routes'));