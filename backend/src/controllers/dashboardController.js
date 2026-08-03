const pool = require('../config/database');

const getDashboard = async (req, res) => {
  const userId = req.user.id;

  const [userResult, sessionsResult, streakResult, recentResult] = await Promise.all([
    pool.query('SELECT id, name, email, avatar, phone, location, bio FROM users WHERE id = $1', [userId]),
    pool.query(
      `SELECT COUNT(*) as total,
              AVG(total_score) as avg_score,
              COUNT(CASE WHEN status='completed' THEN 1 END) as completed
       FROM interview_sessions WHERE user_id = $1`,
      [userId]
    ),
    pool.query(
      `SELECT COUNT(*) as streak FROM practice_streaks
       WHERE user_id = $1 AND practice_date >= CURRENT_DATE - INTERVAL '30 days'`,
      [userId]
    ),
    pool.query(
      `SELECT id, company, role, difficulty, total_score, status, created_at
       FROM interview_sessions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`,
      [userId]
    ),
  ]);

  // Profile completion
  const user = userResult.rows[0];
  const fields = ['name', 'email', 'phone', 'location', 'bio'];
  const filled = fields.filter((f) => user[f]).length;
  const profileCompletion = Math.round((filled / fields.length) * 100);

  // Weekly performance (last 7 sessions)
  const weeklyResult = await pool.query(
    `SELECT DATE(created_at) as date, AVG(total_score) as avg_score
     FROM interview_sessions WHERE user_id = $1 AND status='completed'
     AND created_at >= NOW() - INTERVAL '7 days'
     GROUP BY DATE(created_at) ORDER BY date`,
    [userId]
  );

  res.json({
    user: { ...user, profileCompletion },
    stats: {
      totalSessions: parseInt(sessionsResult.rows[0].total),
      avgScore: parseFloat(sessionsResult.rows[0].avg_score || 0).toFixed(1),
      completedSessions: parseInt(sessionsResult.rows[0].completed),
      practiceStreak: parseInt(streakResult.rows[0].streak),
    },
    recentSessions: recentResult.rows,
    weeklyPerformance: weeklyResult.rows,
  });
};

module.exports = { getDashboard };
