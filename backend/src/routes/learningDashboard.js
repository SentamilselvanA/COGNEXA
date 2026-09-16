const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { getDashboard, getCompanies, setTargetCompany, getLeaderboard } = require('../controllers/learningDashboardController');
const asyncHandler = require('../middleware/asyncHandler');

router.use(authenticate);
router.get('/', asyncHandler(getDashboard));
router.get('/companies', getCompanies);
router.put('/preferences', asyncHandler(setTargetCompany));
router.get('/leaderboard', asyncHandler(getLeaderboard));

module.exports = router;
