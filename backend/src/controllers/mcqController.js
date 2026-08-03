const pool = require('../config/database');
const { generateMCQQuestions } = require('../services/groqService');
const { updateUserProgress, updateStreak } = require('./aptitudeController');

const MCQ_TOPICS = [
  'Operating Systems', 'DBMS', 'Computer Networks', 'OOP',
  'Java', 'Python', 'C++', 'SQL', 'React', 'Node.js',
  'JavaScript', 'System Design', 'Git', 'Linux',
];

const getTopics = (req, res) => res.json(MCQ_TOPICS);

const startMCQSession = async (req, res) => {
  const { topic, difficulty = 'Medium', count = 10 } = req.body;
  if (!MCQ_TOPICS.includes(topic))
    return res.status(400).json({ message: 'Invalid topic' });

  let questions;
  try {
    questions = await generateMCQQuestions({ topic, difficulty, count });
  } catch (err) {
    console.error('MCQ generation error:', err.message);
    return res.status(500).json({ message: 'Failed to generate MCQ questions. Please try again.' });
  }

  const result = await pool.query(
    `INSERT INTO mcq_sessions (user_id, topic, questions, status)
     VALUES ($1, $2, $3, 'active') RETURNING id, topic, questions`,
    [req.user.id, topic, JSON.stringify(questions)]
  );

  res.status(201).json(result.rows[0]);
};

const submitMCQSession = async (req, res) => {
  const { sessionId, answers, timeTaken } = req.body;

  const sessionResult = await pool.query(
    `SELECT * FROM mcq_sessions WHERE id=$1 AND user_id=$2`,
    [sessionId, req.user.id]
  );
  if (sessionResult.rows.length === 0)
    return res.status(404).json({ message: 'Session not found' });

  const session = sessionResult.rows[0];
  const questions = session.questions;

  let correct = 0;
  const detailedResults = questions.map((q, i) => {
    const isCorrect = answers[i] === q.correct_option;
    if (isCorrect) correct++;
    return { ...q, user_answer: answers[i], is_correct: isCorrect };
  });

  const score = Math.round((correct / questions.length) * 100);
  const xp = Math.round(score * 0.2) + 5;

  await pool.query(
    `UPDATE mcq_sessions SET answers=$1, score=$2, accuracy=$2, time_taken=$3,
     xp_earned=$4, status='completed', completed_at=NOW() WHERE id=$5`,
    [JSON.stringify(answers), score, timeTaken, xp, sessionId]
  );

  await pool.query(`UPDATE users SET xp_points = xp_points + $1 WHERE id=$2`, [xp, req.user.id]);
  await pool.query(
    `UPDATE user_progress SET mcq_attempted = mcq_attempted + $1 WHERE user_id=$2`,
    [questions.length, req.user.id]
  );
  await updateUserProgress(req.user.id, 'mcq', score);
  await updateStreak(req.user.id);

  res.json({ score, xp, detailedResults, correct, total: questions.length });
};

const getMCQHistory = async (req, res) => {
  const result = await pool.query(
    `SELECT id, topic, score, accuracy, time_taken, xp_earned, completed_at
     FROM mcq_sessions WHERE user_id=$1 AND status='completed'
     ORDER BY completed_at DESC LIMIT 20`,
    [req.user.id]
  );
  res.json(result.rows);
};

const getMCQAnalytics = async (req, res) => {
  const result = await pool.query(
    `SELECT topic, AVG(score) as avg_score, COUNT(*) as attempts
     FROM mcq_sessions WHERE user_id=$1 AND status='completed'
     GROUP BY topic ORDER BY avg_score ASC`,
    [req.user.id]
  );
  res.json(result.rows);
};

module.exports = { getTopics, startMCQSession, submitMCQSession, getMCQHistory, getMCQAnalytics };
