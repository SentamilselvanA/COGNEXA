const router = require('express').Router();
const {
  getUsers, toggleUserStatus, getAnalytics,
  getPredefinedQuestions, createPredefinedQuestion, deletePredefinedQuestion
} = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middleware/auth');

router.use(authenticate, isAdmin);

router.get('/users', getUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/analytics', getAnalytics);
router.get('/questions', getPredefinedQuestions);
router.post('/questions', createPredefinedQuestion);
router.delete('/questions/:id', deletePredefinedQuestion);

module.exports = router;
