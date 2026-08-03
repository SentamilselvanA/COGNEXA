const pool = require('../config/database');

const getUsers = async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const offset = (page - 1) * limit;

  let query = `SELECT id, name, email, role, is_active, created_at FROM users`;
  const params = [];

  if (search) {
    query += ` WHERE name ILIKE $1 OR email ILIKE $1`;
    params.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);

  const result = await pool.query(query, params);
  const count = await pool.query('SELECT COUNT(*) FROM users');

  res.json({ users: result.rows, total: parseInt(count.rows[0].count) });
};

const toggleUserStatus = async (req, res) => {
  const { id } = req.params;
  const result = await pool.query(
    'UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING id, name, is_active',
    [id]
  );
  res.json(result.rows[0]);
};

const getAnalytics = async (req, res) => {
  const [usersCount, sessionsCount, avgScore, topRoles] = await Promise.all([
    pool.query('SELECT COUNT(*) FROM users'),
    pool.query('SELECT COUNT(*) FROM interview_sessions'),
    pool.query('SELECT AVG(total_score) FROM interview_sessions WHERE status=$1', ['completed']),
    pool.query(
      `SELECT role, COUNT(*) as count FROM interview_sessions GROUP BY role ORDER BY count DESC LIMIT 5`
    ),
  ]);

  const dailySignups = await pool.query(
    `SELECT DATE(created_at) as date, COUNT(*) as count
     FROM users WHERE created_at >= NOW() - INTERVAL '30 days'
     GROUP BY DATE(created_at) ORDER BY date`
  );

  res.json({
    totalUsers: parseInt(usersCount.rows[0].count),
    totalSessions: parseInt(sessionsCount.rows[0].count),
    avgScore: parseFloat(avgScore.rows[0].avg || 0).toFixed(1),
    topRoles: topRoles.rows,
    dailySignups: dailySignups.rows,
  });
};

const getPredefinedQuestions = async (req, res) => {
  const result = await pool.query('SELECT * FROM predefined_questions ORDER BY created_at DESC');
  res.json(result.rows);
};

const createPredefinedQuestion = async (req, res) => {
  const { company, role, category, question_text, expected_answer, difficulty } = req.body;
  const result = await pool.query(
    `INSERT INTO predefined_questions (company, role, category, question_text, expected_answer, difficulty, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [company, role, category, question_text, expected_answer, difficulty, req.user.id]
  );
  res.status(201).json(result.rows[0]);
};

const deletePredefinedQuestion = async (req, res) => {
  await pool.query('DELETE FROM predefined_questions WHERE id = $1', [req.params.id]);
  res.json({ message: 'Question deleted' });
};

module.exports = { getUsers, toggleUserStatus, getAnalytics, getPredefinedQuestions, createPredefinedQuestion, deletePredefinedQuestion };
