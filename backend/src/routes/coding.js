const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { getTopics, getProblems, markSolved, getRecommendations, getCodingStats } = require('../controllers/codingController');

router.use(authenticate);
router.get('/topics', getTopics);
router.get('/problems', getProblems);
router.post('/solved', markSolved);
router.get('/recommendations', getRecommendations);
router.get('/stats', getCodingStats);

module.exports = router;
