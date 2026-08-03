const router = require('express').Router();
const { uploadResume, getResume, deleteResume, downloadResume } = require('../controllers/resumeController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', authenticate, upload.single('resume'), uploadResume);
router.get('/', authenticate, getResume);
router.delete('/', authenticate, deleteResume);
router.get('/download', authenticate, downloadResume);

module.exports = router;
