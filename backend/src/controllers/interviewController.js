const pool = require('../config/database');
const { generateQuestions, evaluateAnswer, generateRecommendations } = require('../services/groqService');

const createSession = async (req, res) => {
  const { company, role, skills, experienceLevel, difficulty, numQuestions, interviewType } = req.body;

  if (!role || !skills || !experienceLevel || !difficulty)
    return res.status(400).json({ message: 'Missing required fields' });

  const skillsArray = Array.isArray(skills) ? skills : [skills];
  if (skillsArray.length === 0)
    return res.status(400).json({ message: 'At least one skill is required' });

  // Create session
  const sessionResult = await pool.query(
    `INSERT INTO interview_sessions (user_id, company, role, skills, experience_level, difficulty, interview_type, num_questions, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'generating') RETURNING *`,
    [req.user.id, company, role, skillsArray, experienceLevel, difficulty, interviewType, numQuestions || 10]
  );
  const session = sessionResult.rows[0];

  // Generate questions via Groq
  const questions = await generateQuestions({ company, role, skills: skillsArray, experienceLevel, difficulty, numQuestions: numQuestions || 10, interviewType });

  // Store questions
  for (const q of questions) {
    await pool.query(
      `INSERT INTO interview_questions (session_id, question_number, question_text, category, expected_answer, difficulty)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [session.id, q.question_number, q.question_text, q.category, q.expected_answer, q.difficulty]
    );
  }

  await pool.query(`UPDATE interview_sessions SET status='active', started_at=NOW() WHERE id=$1`, [session.id]);

  // Update practice streak
  await pool.query(
    `INSERT INTO practice_streaks (user_id, practice_date) VALUES ($1, CURRENT_DATE) ON CONFLICT DO NOTHING`,
    [req.user.id]
  );

  const updatedSession = await pool.query('SELECT * FROM interview_sessions WHERE id = $1', [session.id]);
  const storedQuestions = await pool.query(
    'SELECT * FROM interview_questions WHERE session_id = $1 ORDER BY question_number',
    [session.id]
  );

  res.status(201).json({ session: updatedSession.rows[0], questions: storedQuestions.rows });
};

const getSession = async (req, res) => {
  const { id } = req.params;
  const session = await pool.query(
    'SELECT * FROM interview_sessions WHERE id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (session.rows.length === 0) return res.status(404).json({ message: 'Session not found' });

  const questions = await pool.query(
    'SELECT * FROM interview_questions WHERE session_id = $1 ORDER BY question_number',
    [id]
  );

  res.json({ session: session.rows[0], questions: questions.rows });
};

const saveAnswer = async (req, res) => {
  const { questionId } = req.params;
  const { answer, isBookmarked } = req.body;

  await pool.query(
    `UPDATE interview_questions SET user_answer=$1, is_bookmarked=COALESCE($2, is_bookmarked) WHERE id=$3`,
    [answer, isBookmarked, questionId]
  );

  res.json({ message: 'Answer saved' });
};

const submitSession = async (req, res) => {
  const { id } = req.params;

  const session = await pool.query(
    'SELECT * FROM interview_sessions WHERE id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (session.rows.length === 0) return res.status(404).json({ message: 'Session not found' });

  const questions = await pool.query(
    'SELECT * FROM interview_questions WHERE session_id = $1 ORDER BY question_number',
    [id]
  );

  // Evaluate each answer
  let totalScore = 0;
  let evaluatedCount = 0;

  for (const q of questions.rows) {
    const evaluation = await evaluateAnswer({
      questionText: q.question_text,
      userAnswer: q.user_answer,
      expectedAnswer: q.expected_answer,
      category: q.category,
    });

    await pool.query(
      `UPDATE interview_questions SET score=$1, feedback=$2 WHERE id=$3`,
      [evaluation.score, JSON.stringify(evaluation), q.id]
    );

    totalScore += evaluation.score || 0;
    evaluatedCount++;
  }

  const avgScore = evaluatedCount > 0 ? (totalScore / evaluatedCount).toFixed(2) : 0;

  // Calculate time taken
  const startTime = new Date(session.rows[0].started_at);
  const timeTaken = Math.floor((Date.now() - startTime.getTime()) / 1000);

  await pool.query(
    `UPDATE interview_sessions SET status='completed', total_score=$1, time_taken=$2, completed_at=NOW() WHERE id=$3`,
    [avgScore, timeTaken, id]
  );

  const updatedQuestions = await pool.query(
    'SELECT * FROM interview_questions WHERE session_id = $1 ORDER BY question_number',
    [id]
  );

  res.json({
    session: { ...session.rows[0], total_score: avgScore, status: 'completed' },
    questions: updatedQuestions.rows,
    totalScore: avgScore,
  });
};

const getResults = async (req, res) => {
  const { id } = req.params;

  const session = await pool.query(
    'SELECT * FROM interview_sessions WHERE id = $1 AND user_id = $2',
    [id, req.user.id]
  );
  if (session.rows.length === 0) return res.status(404).json({ message: 'Session not found' });

  const questions = await pool.query(
    'SELECT * FROM interview_questions WHERE session_id = $1 ORDER BY question_number',
    [id]
  );

  // Compute category scores
  const categoryScores = {};
  for (const q of questions.rows) {
    if (!categoryScores[q.category]) categoryScores[q.category] = { total: 0, count: 0 };
    categoryScores[q.category].total += q.score || 0;
    categoryScores[q.category].count++;
  }

  const topicScores = Object.entries(categoryScores).map(([topic, data]) => ({
    topic,
    score: parseFloat((data.total / data.count).toFixed(2)),
  }));

  const weakAreas = topicScores.filter((t) => t.score < 6).map((t) => t.topic);
  const strongAreas = topicScores.filter((t) => t.score >= 7).map((t) => t.topic);

  // Generate AI recommendations
  let recommendations = {};
  try {
    recommendations = await generateRecommendations({
      role: session.rows[0].role,
      scores: { average: session.rows[0].total_score },
      weakAreas,
    });
  } catch (err) {
    console.error('Recommendations error:', err.message);
  }

  res.json({
    session: session.rows[0],
    questions: questions.rows,
    analytics: { topicScores, weakAreas, strongAreas, recommendations },
  });
};

const getSessions = async (req, res) => {
  const { page = 1, limit = 10, search, status } = req.query;
  const offset = (page - 1) * limit;

  let query = `SELECT * FROM interview_sessions WHERE user_id = $1`;
  const params = [req.user.id];
  let paramIdx = 2;

  if (status) {
    query += ` AND status = $${paramIdx++}`;
    params.push(status);
  }
  if (search) {
    query += ` AND (role ILIKE $${paramIdx} OR company ILIKE $${paramIdx})`;
    params.push(`%${search}%`);
    paramIdx++;
  }

  query += ` ORDER BY created_at DESC LIMIT $${paramIdx++} OFFSET $${paramIdx}`;
  params.push(limit, offset);

  const result = await pool.query(query, params);
  const countResult = await pool.query(
    'SELECT COUNT(*) FROM interview_sessions WHERE user_id = $1',
    [req.user.id]
  );

  res.json({ sessions: result.rows, total: parseInt(countResult.rows[0].count) });
};

const deleteSession = async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM interview_sessions WHERE id = $1 AND user_id = $2', [id, req.user.id]);
  res.json({ message: 'Session deleted' });
};

module.exports = { createSession, getSession, saveAnswer, submitSession, getResults, getSessions, deleteSession };
