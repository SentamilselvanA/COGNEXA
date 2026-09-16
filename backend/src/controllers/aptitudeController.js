const pool = require('../config/database');
const {
  generateAptitudeQuestions, classifyLevel, calculateReadiness,
  generateDailyPlan, generateCodingRecommendations,
} = require('../services/groqService');

const ASSESSMENT_SECTIONS = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Data Interpretation',
  'Analytical Reasoning',
];

// ─── Initial Assessment ───────────────────────────────────────────────────────

const startAssessment = async (req, res) => {
  // Check if already completed — return 200 with a flag so frontend can redirect
  const existing = await pool.query(
    `SELECT id FROM aptitude_assessments WHERE user_id=$1 AND status='completed'`,
    [req.user.id]
  );
  if (existing.rows.length > 0) {
    return res.status(200).json({ alreadyCompleted: true, message: 'Assessment already completed' });
  }

  let questions;
  try {
    questions = await generateAptitudeQuestions({
      sections: ASSESSMENT_SECTIONS,
      questionsPerSection: 6,
      difficulty: 'Mixed',
    });
  } catch (err) {
    console.error('Assessment generation error:', err.message);
    return res.status(500).json({ message: 'Failed to generate assessment questions. Please try again.' });
  }

  const result = await pool.query(
    `INSERT INTO aptitude_assessments (user_id, questions, status, started_at)
     VALUES ($1, $2, 'active', NOW()) RETURNING id, questions, started_at`,
    [req.user.id, JSON.stringify(questions)]
  );

  res.status(201).json(result.rows[0]);
};

const submitAssessment = async (req, res) => {
  const { assessmentId, answers, timeTaken } = req.body;

  const assessmentResult = await pool.query(
    `SELECT * FROM aptitude_assessments WHERE id=$1 AND user_id=$2`,
    [assessmentId, req.user.id]
  );
  if (assessmentResult.rows.length === 0)
    return res.status(404).json({ message: 'Assessment not found' });

  const assessment = assessmentResult.rows[0];
  const questions = assessment.questions;

  // Calculate section scores
  const sectionScores = {};
  let totalCorrect = 0;

  ASSESSMENT_SECTIONS.forEach((section) => {
    const sectionQs = questions.filter((q) => q.section === section);
    let correct = 0;
    sectionQs.forEach((q, i) => {
      const qIndex = questions.indexOf(q);
      if (answers[qIndex] === q.correct_option) correct++;
    });
    sectionScores[section] = {
      correct,
      total: sectionQs.length,
      score: sectionQs.length > 0 ? Math.round((correct / sectionQs.length) * 100) : 0,
    };
    totalCorrect += correct;
  });

  const overallScore = Math.round((totalCorrect / questions.length) * 100);
  const accuracy = overallScore;
  const assignedLevel = classifyLevel(overallScore);

  await pool.query(
    `UPDATE aptitude_assessments SET answers=$1, section_scores=$2, overall_score=$3,
     accuracy=$4, time_taken=$5, assigned_level=$6, status='completed', completed_at=NOW()
     WHERE id=$7`,
    [JSON.stringify(answers), JSON.stringify(sectionScores), overallScore, accuracy, timeTaken, assignedLevel, assessmentId]
  );

  // Update user level
  await pool.query(
    `UPDATE users SET user_level=$1, assessment_completed=true, updated_at=NOW() WHERE id=$2`,
    [assignedLevel, req.user.id]
  );

  // Init user_progress
  await pool.query(
    `INSERT INTO user_progress (user_id, aptitude_score)
     VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET aptitude_score=$2, updated_at=NOW()`,
    [req.user.id, overallScore]
  );

  // Award XP
  const xp = Math.round(overallScore * 0.5) + 50;
  await pool.query(`UPDATE users SET xp_points = xp_points + $1 WHERE id=$2`, [xp, req.user.id]);

  // Check badge
  await awardBadge(req.user.id, 'assessment_complete', 'Assessment Champion', 'Completed the initial aptitude assessment');

  res.json({ overallScore, sectionScores, assignedLevel, accuracy, xp });
};

// ─── Aptitude Practice ────────────────────────────────────────────────────────

const startAptitudePractice = async (req, res) => {
  const { section, difficulty = 'Mixed', count = 10 } = req.body;
  const sections = section ? [section] : ASSESSMENT_SECTIONS.slice(0, 3);

  const questions = await generateAptitudeQuestions({
    sections,
    questionsPerSection: Math.ceil(count / sections.length),
    difficulty,
  });

  const result = await pool.query(
    `INSERT INTO aptitude_sessions (user_id, section, questions)
     VALUES ($1, $2, $3) RETURNING id, questions`,
    [req.user.id, section || 'Mixed', JSON.stringify(questions)]
  );

  res.status(201).json(result.rows[0]);
};

const submitAptitudePractice = async (req, res) => {
  const { sessionId, answers, timeTaken } = req.body;

  const sessionResult = await pool.query(
    `SELECT * FROM aptitude_sessions WHERE id=$1 AND user_id=$2`,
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
  const accuracy = score;
  const xp = Math.round(score * 0.3) + 10;

  await pool.query(
    `UPDATE aptitude_sessions SET answers=$1, score=$2, accuracy=$3, time_taken=$4, xp_earned=$5, completed_at=NOW()
     WHERE id=$6`,
    [JSON.stringify(answers), score, accuracy, timeTaken, xp, sessionId]
  );

  await pool.query(`UPDATE users SET xp_points = xp_points + $1 WHERE id=$2`, [xp, req.user.id]);
  await updateUserProgress(req.user.id, 'aptitude', score);
  await updateStreak(req.user.id);

  res.json({ score, accuracy, xp, detailedResults, correct, total: questions.length });
};

const getAptitudeHistory = async (req, res) => {
  const result = await pool.query(
    `SELECT id, section, score, accuracy, time_taken, xp_earned, completed_at, created_at
     FROM aptitude_sessions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20`,
    [req.user.id]
  );
  res.json(result.rows);
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const updateUserProgress = async (userId, type, score) => {
  const field = `${type}_score`;
  await pool.query(
    `INSERT INTO user_progress (user_id, ${field}, total_sessions, last_activity)
     VALUES ($1, $2, 1, NOW())
     ON CONFLICT (user_id) DO UPDATE
     SET ${field} = (user_progress.${field} * 0.7 + $2 * 0.3),
         total_sessions = user_progress.total_sessions + 1,
         last_activity = NOW(),
         updated_at = NOW()`,
    [userId, score]
  );
};

const updateStreak = async (userId) => {
  await pool.query(
    `INSERT INTO practice_streaks (user_id, practice_date) VALUES ($1, CURRENT_DATE) ON CONFLICT DO NOTHING`,
    [userId]
  );
  // Recalculate streak
  const streakResult = await pool.query(
    `WITH consecutive AS (
       SELECT practice_date,
              practice_date - (ROW_NUMBER() OVER (ORDER BY practice_date))::INTEGER AS grp
       FROM practice_streaks WHERE user_id=$1
     )
     SELECT COUNT(*) as streak FROM consecutive
     WHERE grp = (SELECT grp FROM consecutive ORDER BY practice_date DESC LIMIT 1)`,
    [userId]
  );
  const streak = parseInt(streakResult.rows[0]?.streak || 0);
  await pool.query(
    `UPDATE user_progress SET current_streak=$1, longest_streak=GREATEST(longest_streak,$1) WHERE user_id=$2`,
    [streak, userId]
  );
};

const awardBadge = async (userId, key, name, desc) => {
  await pool.query(
    `INSERT INTO user_achievements (user_id, badge_key, badge_name, badge_desc)
     VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
    [userId, key, name, desc]
  );
};

module.exports = {
  startAssessment, submitAssessment,
  startAptitudePractice, submitAptitudePractice, getAptitudeHistory,
  updateUserProgress, updateStreak, awardBadge,
};
