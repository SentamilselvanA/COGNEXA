const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const {
  startAssessment, submitAssessment,
  startAptitudePractice, submitAptitudePractice, getAptitudeHistory,
} = require('../controllers/aptitudeController');

router.use(authenticate);
router.post('/assessment/start', startAssessment);
router.post('/assessment/submit', submitAssessment);
router.post('/practice/start', startAptitudePractice);
router.post('/practice/submit', submitAptitudePractice);
router.get('/history', getAptitudeHistory);

module.exports = router;
