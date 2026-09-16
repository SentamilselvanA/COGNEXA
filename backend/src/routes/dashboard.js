const router = require('express').Router();
const { getDashboard } = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', authenticate, asyncHandler(getDashboard));

module.exports = router;
