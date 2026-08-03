const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { chat, getChatHistory } = require('../controllers/aiAssistantController');

router.use(authenticate);
router.post('/chat', chat);
router.get('/history', getChatHistory);

module.exports = router;
