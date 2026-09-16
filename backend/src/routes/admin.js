const router = require('express').Router();
const {
  getUsers, toggleUserStatus, getAnalytics,
  getPredefinedQuestions, createPredefinedQuestion, deletePredefinedQuestion
} = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

router.use(authenticate, isAdmin);

router.get('/users', asyncHandler(getUsers));
router.put('/users/:id/toggle', asyncHandler(toggleUserStatus));
router.get('/analytics', asyncHandler(getAnalytics));
router.get('/questions', asyncHandler(getPredefinedQuestions));
router.post('/questions', asyncHandler(createPredefinedQuestion));
router.delete('/questions/:id', asyncHandler(deletePredefinedQuestion));

module.exports = router;
