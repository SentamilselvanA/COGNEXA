const pool = require('../config/database');
const { generateCodingRecommendations } = require('../services/groqService');
const { updateUserProgress, updateStreak } = require('./aptitudeController');

const CODING_TOPICS = [
  'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue',
  'Trees', 'Graphs', 'Dynamic Programming', 'Greedy',
  'Binary Search', 'Recursion', 'Bit Manipulation',
];

const getTopics = (req, res) => res.json(CODING_TOPICS);

const getProblems = async (req, res) => {
  const { topic, difficulty, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query = `SELECT cp.*, 
    CASE WHEN ucp.user_id IS NOT NULL THEN true ELSE false END as is_solved
    FROM coding_problems cp
    LEFT JOIN user_coding_progress ucp ON cp.id = ucp.problem_id AND ucp.user_id = $1
    WHERE cp.is_active = true`;
  const params = [req.user.id];
  let idx = 2;

  if (topic) { query += ` AND cp.topic = $${idx++}`; params.push(topic); }
  if (difficulty) { query += ` AND cp.difficulty = $${idx++}`; params.push(difficulty); }

  query += ` ORDER BY cp.difficulty, cp.title LIMIT $${idx++} OFFSET $${idx}`;
  params.push(limit, offset);

  const result = await pool.query(query, params);
  const count = await pool.query(
    `SELECT COUNT(*) FROM coding_problems WHERE is_active=true${topic ? ` AND topic='${topic}'` : ''}${difficulty ? ` AND difficulty='${difficulty}'` : ''}`
  );

  res.json({ problems: result.rows, total: parseInt(count.rows[0].count) });
};

const markSolved = async (req, res) => {
  const { problemId, timeTaken, language } = req.body;

  const problem = await pool.query('SELECT * FROM coding_problems WHERE id=$1', [problemId]);
  if (problem.rows.length === 0) return res.status(404).json({ message: 'Problem not found' });

  const xpMap = { Easy: 10, Medium: 25, Hard: 50 };
  const xp = xpMap[problem.rows[0].difficulty] || 10;

  await pool.query(
    `INSERT INTO user_coding_progress (user_id, problem_id, time_taken, language, xp_earned)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id, problem_id) DO UPDATE SET time_taken=$3, language=$4, solved_at=NOW()`,
    [req.user.id, problemId, timeTaken, language, xp]
  );

  await pool.query(`UPDATE users SET xp_points = xp_points + $1 WHERE id=$2`, [xp, req.user.id]);
  await pool.query(
    `UPDATE user_progress SET problems_solved = problems_solved + 1 WHERE user_id=$1`,
    [req.user.id]
  );
  await updateStreak(req.user.id);

  res.json({ message: 'Problem marked as solved', xp });
};

const getRecommendations = async (req, res) => {
  const userResult = await pool.query(
    `SELECT u.user_level, u.target_company, u.preferred_language, up.weak_topics
     FROM users u LEFT JOIN user_progress up ON u.id = up.user_id WHERE u.id=$1`,
    [req.user.id]
  );
  const user = userResult.rows[0];

  const solvedResult = await pool.query(
    `SELECT cp.title FROM user_coding_progress ucp
     JOIN coding_problems cp ON ucp.problem_id = cp.id WHERE ucp.user_id=$1`,
    [req.user.id]
  );
  const solvedTitles = solvedResult.rows.map((r) => r.title);

  const recommendations = await generateCodingRecommendations({
    level: user.user_level,
    weakTopics: user.weak_topics || [],
    targetCompany: user.target_company,
    language: user.preferred_language,
    solvedProblems: solvedTitles,
  });

  res.json(recommendations);
};

const getCodingStats = async (req, res) => {
  const [statsResult, topicResult] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) as total_solved,
              COUNT(CASE WHEN cp.difficulty='Easy' THEN 1 END) as easy,
              COUNT(CASE WHEN cp.difficulty='Medium' THEN 1 END) as medium,
              COUNT(CASE WHEN cp.difficulty='Hard' THEN 1 END) as hard
       FROM user_coding_progress ucp
       JOIN coding_problems cp ON ucp.problem_id = cp.id
       WHERE ucp.user_id=$1`,
      [req.user.id]
    ),
    pool.query(
      `SELECT cp.topic, COUNT(*) as solved
       FROM user_coding_progress ucp
       JOIN coding_problems cp ON ucp.problem_id = cp.id
       WHERE ucp.user_id=$1 GROUP BY cp.topic`,
      [req.user.id]
    ),
  ]);

  res.json({ stats: statsResult.rows[0], topicBreakdown: topicResult.rows });
};

module.exports = { getTopics, getProblems, markSolved, getRecommendations, getCodingStats };
