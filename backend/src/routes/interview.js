const router = require('express').Router();
const {
  createSession, getSession, saveAnswer, submitSession,
  getResults, getSessions, deleteSession
} = require('../controllers/interviewController');
const { authenticate } = require('../middleware/auth');

router.post('/sessions', authenticate, createSession);
router.get('/sessions', authenticate, getSessions);
router.get('/sessions/:id', authenticate, getSession);
router.delete('/sessions/:id', authenticate, deleteSession);
router.put('/questions/:questionId/answer', authenticate, saveAnswer);
router.post('/sessions/:id/submit', authenticate, submitSession);
router.get('/sessions/:id/results', authenticate, getResults);

module.exports = router;
