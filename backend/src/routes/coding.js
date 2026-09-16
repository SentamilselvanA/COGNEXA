const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { getTopics, getProblems, markSolved, getRecommendations, getCodingStats } = require('../controllers/codingController');
const asyncHandler = require('../middleware/asyncHandler');

router.use(authenticate);
router.get('/topics', getTopics);
router.get('/problems', asyncHandler(getProblems));
router.post('/solved', asyncHandler(markSolved));
router.get('/recommendations', asyncHandler(getRecommendations));
router.get('/stats', asyncHandler(getCodingStats));

module.exports = router;
