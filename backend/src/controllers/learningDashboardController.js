const pool = require('../config/database');
const { generateDailyPlan, calculateReadiness } = require('../services/groqService');

const COMPANIES = [
  'Google', 'Amazon', 'Microsoft', 'Atlassian', 'Adobe',
  'Oracle', 'Zoho', 'TCS', 'Infosys', 'Accenture',
];

const getDashboard = async (req, res) => {
  const userId = req.user.id;

  const [userResult, progressResult, achievementsResult, recentAptitude, recentMCQ, recentInterview] = await Promise.all([
    pool.query(
      `SELECT id, name, email, avatar, user_level, xp_points, assessment_completed,
              target_company, preferred_language, interview_readiness
       FROM users WHERE id=$1`,
      [userId]
    ),
    pool.query(`SELECT * FROM user_progress WHERE user_id=$1`, [userId]),
    pool.query(
      `SELECT badge_key, badge_name, badge_desc, earned_at FROM user_achievements
       WHERE user_id=$1 ORDER BY earned_at DESC LIMIT 6`,
      [userId]
    ),
    pool.query(
      `SELECT score, section, completed_at FROM aptitude_sessions
       WHERE user_id=$1 AND completed_at IS NOT NULL ORDER BY completed_at DESC LIMIT 7`,
      [userId]
    ),
    pool.query(
      `SELECT score, topic, completed_at FROM mcq_sessions
       WHERE user_id=$1 AND status='completed' ORDER BY completed_at DESC LIMIT 7`,
      [userId]
    ),
    pool.query(
      `SELECT total_score, role, completed_at FROM interview_sessions
       WHERE user_id=$1 AND status='completed' ORDER BY completed_at DESC LIMIT 5`,
      [userId]
    ),
  ]);

  const user = userResult.rows[0];
  const progress = progressResult.rows[0] || {};

  // Today's tasks
  const todayTask = await pool.query(
    `SELECT * FROM daily_tasks WHERE user_id=$1 AND task_date=CURRENT_DATE`,
    [userId]
  );

  let dailyTasks = null;
  if (todayTask.rows.length === 0) {
    const plan = await generateDailyPlan({
      level: user.user_level,
      weakTopics: progress.weak_topics || [],
      targetCompany: user.target_company,
    });
    const result = await pool.query(
      `INSERT INTO daily_tasks (user_id, task_date, tasks) VALUES ($1, CURRENT_DATE, $2) RETURNING *`,
      [userId, JSON.stringify(plan)]
    );
    dailyTasks = result.rows[0];
  } else {
    dailyTasks = todayTask.rows[0];
  }

  // Readiness score
  const readiness = calculateReadiness({
    aptitudeScore: progress.aptitude_score || 0,
    codingScore: Math.min(100, (progress.problems_solved || 0) * 5),
    mcqScore: progress.mcq_score || 0,
    interviewScore: progress.interview_score || 0,
    streak: progress.current_streak || 0,
    consistency: progress.total_sessions || 0,
  });

  // Update readiness in DB
  await pool.query(`UPDATE users SET interview_readiness=$1 WHERE id=$2`, [readiness, userId]);

  // Profile completion
  const userFull = await pool.query(
    `SELECT name, email, phone, location, bio FROM users WHERE id=$1`,
    [userId]
  );
  const fields = ['name', 'email', 'phone', 'location', 'bio'];
  const filled = fields.filter((f) => userFull.rows[0][f]).length;
  const profileCompletion = Math.round((filled / fields.length) * 100);

  // Weekly performance chart data
  const weeklyData = await pool.query(
    `SELECT DATE(completed_at) as date, AVG(score) as avg_score, 'aptitude' as type
     FROM aptitude_sessions WHERE user_id=$1 AND completed_at >= NOW() - INTERVAL '7 days'
     GROUP BY DATE(completed_at)
     UNION ALL
     SELECT DATE(completed_at), AVG(score), 'mcq'
     FROM mcq_sessions WHERE user_id=$1 AND status='completed' AND completed_at >= NOW() - INTERVAL '7 days'
     GROUP BY DATE(completed_at)
     ORDER BY date`,
    [userId]
  );

  res.json({
    user: { ...user, profileCompletion, readiness },
    progress: {
      ...progress,
      aptitudeScore: parseFloat(progress.aptitude_score || 0).toFixed(1),
      codingScore: parseFloat(progress.coding_score || 0).toFixed(1),
      mcqScore: parseFloat(progress.mcq_score || 0).toFixed(1),
      interviewScore: parseFloat(progress.interview_score || 0).toFixed(1),
    },
    achievements: achievementsResult.rows,
    dailyTasks,
    weeklyPerformance: weeklyData.rows,
    recentActivity: {
      aptitude: recentAptitude.rows,
      mcq: recentMCQ.rows,
      interview: recentInterview.rows,
    },
  });
};

const getCompanies = (req, res) => res.json(COMPANIES);

const setTargetCompany = async (req, res) => {
  const { company, preferredLanguage } = req.body;
  await pool.query(
    `UPDATE users SET target_company=$1, preferred_language=$2, updated_at=NOW() WHERE id=$3`,
    [company, preferredLanguage, req.user.id]
  );
  res.json({ message: 'Preferences updated' });
};

const getLeaderboard = async (req, res) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.user_level, u.xp_points, up.current_streak, up.problems_solved
     FROM users u LEFT JOIN user_progress up ON u.id = up.user_id
     WHERE u.is_active=true ORDER BY u.xp_points DESC LIMIT 20`
  );
  res.json(result.rows);
};

module.exports = { getDashboard, getCompanies, setTargetCompany, getLeaderboard };
