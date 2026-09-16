const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { chat, getChatHistory } = require('../controllers/aiAssistantController');
const asyncHandler = require('../middleware/asyncHandler');

router.use(authenticate);
router.post('/chat', asyncHandler(chat));
router.get('/history', asyncHandler(getChatHistory));

module.exports = router;
