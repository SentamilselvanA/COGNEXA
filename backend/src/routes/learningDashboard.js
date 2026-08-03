const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { getDashboard, getCompanies, setTargetCompany, getLeaderboard } = require('../controllers/learningDashboardController');

router.use(authenticate);
router.get('/', getDashboard);
router.get('/companies', getCompanies);
router.put('/preferences', setTargetCompany);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
