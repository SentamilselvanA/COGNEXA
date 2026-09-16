const router = require('express').Router();
const {
  createSession, getSession, saveAnswer, submitSession,
  getResults, getSessions, deleteSession
} = require('../controllers/interviewController');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

router.post('/sessions', authenticate, asyncHandler(createSession));
router.get('/sessions', authenticate, asyncHandler(getSessions));
router.get('/sessions/:id', authenticate, asyncHandler(getSession));
router.delete('/sessions/:id', authenticate, asyncHandler(deleteSession));
router.put('/questions/:questionId/answer', authenticate, asyncHandler(saveAnswer));
router.post('/sessions/:id/submit', authenticate, asyncHandler(submitSession));
router.get('/sessions/:id/results', authenticate, asyncHandler(getResults));

module.exports = router;
