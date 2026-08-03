const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { getTopics, startMCQSession, submitMCQSession, getMCQHistory, getMCQAnalytics } = require('../controllers/mcqController');

router.use(authenticate);
router.get('/topics', getTopics);
router.post('/sessions', startMCQSession);
router.post('/sessions/submit', submitMCQSession);
router.get('/history', getMCQHistory);
router.get('/analytics', getMCQAnalytics);

module.exports = router;
