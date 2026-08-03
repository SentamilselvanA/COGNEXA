const pool = require('../config/database');

const createTables = async () => {
  const queries = [
    // Users table
    `CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'user',
      avatar VARCHAR(500),
      phone VARCHAR(50),
      location VARCHAR(255),
      bio TEXT,
      linkedin VARCHAR(500),
      github VARCHAR(500),
      is_active BOOLEAN DEFAULT true,
      assessment_completed BOOLEAN DEFAULT false,
      user_level VARCHAR(50) DEFAULT 'Beginner',
      xp_points INTEGER DEFAULT 0,
      interview_readiness INTEGER DEFAULT 0,
      target_company VARCHAR(255),
      preferred_language VARCHAR(100) DEFAULT 'JavaScript',
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )`,

    // Resumes table
    `CREATE TABLE IF NOT EXISTS resumes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      filename VARCHAR(500) NOT NULL,
      original_name VARCHAR(500) NOT NULL,
      file_path VARCHAR(1000) NOT NULL,
      extracted_text TEXT,
      parsed_data JSONB,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )`,

    // Interview sessions table
    `CREATE TABLE IF NOT EXISTS interview_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      company VARCHAR(255),
      role VARCHAR(255) NOT NULL,
      skills TEXT[],
      experience_level VARCHAR(100),
      difficulty VARCHAR(50),
      interview_type VARCHAR(50),
      num_questions INTEGER DEFAULT 10,
      status VARCHAR(50) DEFAULT 'pending',
      total_score DECIMAL(5,2),
      time_taken INTEGER,
      started_at TIMESTAMP,
      completed_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // Interview questions table
    `CREATE TABLE IF NOT EXISTS interview_questions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id UUID REFERENCES interview_sessions(id) ON DELETE CASCADE,
      question_number INTEGER,
      question_text TEXT NOT NULL,
      category VARCHAR(255),
      expected_answer TEXT,
      difficulty VARCHAR(50),
      user_answer TEXT,
      is_bookmarked BOOLEAN DEFAULT false,
      is_skipped BOOLEAN DEFAULT false,
      score DECIMAL(5,2),
      feedback JSONB,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // Practice streak table
    `CREATE TABLE IF NOT EXISTS practice_streaks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      practice_date DATE NOT NULL,
      UNIQUE(user_id, practice_date)
    )`,

    // Predefined questions (admin)
    `CREATE TABLE IF NOT EXISTS predefined_questions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company VARCHAR(255),
      role VARCHAR(255),
      category VARCHAR(255),
      question_text TEXT NOT NULL,
      expected_answer TEXT,
      difficulty VARCHAR(50),
      is_active BOOLEAN DEFAULT true,
      created_by UUID REFERENCES users(id),
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // Aptitude assessments
    `CREATE TABLE IF NOT EXISTS aptitude_assessments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      questions JSONB NOT NULL,
      answers JSONB,
      section_scores JSONB,
      overall_score DECIMAL(5,2),
      accuracy DECIMAL(5,2),
      time_taken INTEGER,
      difficulty_rating VARCHAR(50),
      assigned_level VARCHAR(50),
      status VARCHAR(50) DEFAULT 'pending',
      started_at TIMESTAMP,
      completed_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // Aptitude practice sessions
    `CREATE TABLE IF NOT EXISTS aptitude_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      section VARCHAR(100),
      questions JSONB NOT NULL,
      answers JSONB,
      score DECIMAL(5,2),
      accuracy DECIMAL(5,2),
      time_taken INTEGER,
      xp_earned INTEGER DEFAULT 0,
      completed_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // Coding problems
    `CREATE TABLE IF NOT EXISTS coding_problems (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR(500) NOT NULL,
      topic VARCHAR(100) NOT NULL,
      difficulty VARCHAR(50) NOT NULL,
      platform VARCHAR(100),
      problem_link VARCHAR(1000),
      description TEXT,
      estimated_time INTEGER,
      companies TEXT[],
      tags TEXT[],
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // User coding progress
    `CREATE TABLE IF NOT EXISTS user_coding_progress (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      problem_id UUID REFERENCES coding_problems(id) ON DELETE CASCADE,
      status VARCHAR(50) DEFAULT 'solved',
      time_taken INTEGER,
      language VARCHAR(100),
      xp_earned INTEGER DEFAULT 0,
      solved_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, problem_id)
    )`,

    // MCQ questions
    `CREATE TABLE IF NOT EXISTS mcq_questions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      topic VARCHAR(100) NOT NULL,
      question_text TEXT NOT NULL,
      options JSONB NOT NULL,
      correct_option INTEGER NOT NULL,
      explanation TEXT,
      difficulty VARCHAR(50) NOT NULL,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // MCQ sessions
    `CREATE TABLE IF NOT EXISTS mcq_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      topic VARCHAR(100) NOT NULL,
      questions JSONB NOT NULL,
      answers JSONB,
      score DECIMAL(5,2),
      accuracy DECIMAL(5,2),
      time_taken INTEGER,
      xp_earned INTEGER DEFAULT 0,
      status VARCHAR(50) DEFAULT 'pending',
      completed_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW()
    )`,

    // User progress tracking
    `CREATE TABLE IF NOT EXISTS user_progress (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
      aptitude_score DECIMAL(5,2) DEFAULT 0,
      coding_score DECIMAL(5,2) DEFAULT 0,
      mcq_score DECIMAL(5,2) DEFAULT 0,
      interview_score DECIMAL(5,2) DEFAULT 0,
      weak_topics TEXT[],
      strong_topics TEXT[],
      improvement_trend VARCHAR(50) DEFAULT 'stable',
      total_sessions INTEGER DEFAULT 0,
      total_xp INTEGER DEFAULT 0,
      current_streak INTEGER DEFAULT 0,
      longest_streak INTEGER DEFAULT 0,
      problems_solved INTEGER DEFAULT 0,
      mcq_attempted INTEGER DEFAULT 0,
      aptitude_attempted INTEGER DEFAULT 0,
      last_activity TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )`,

    // Achievements / badges
    `CREATE TABLE IF NOT EXISTS user_achievements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      badge_key VARCHAR(100) NOT NULL,
      badge_name VARCHAR(255) NOT NULL,
      badge_desc TEXT,
      earned_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, badge_key)
    )`,

    // Daily tasks
    `CREATE TABLE IF NOT EXISTS daily_tasks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      task_date DATE NOT NULL,
      tasks JSONB NOT NULL,
      completed_tasks JSONB DEFAULT '[]',
      xp_earned INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, task_date)
    )`,

    // AI chat history
    `CREATE TABLE IF NOT EXISTS ai_chat_history (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      messages JSONB NOT NULL DEFAULT '[]',
      context VARCHAR(100),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )`,
  ];

  for (const query of queries) {
    await pool.query(query);
  }

  // Migrate existing users table — add columns added after initial deploy
  const migrations = [
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS assessment_completed BOOLEAN DEFAULT false`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS user_level VARCHAR(50) DEFAULT 'Beginner'`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_points INTEGER DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS interview_readiness INTEGER DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS target_company VARCHAR(255)`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(100) DEFAULT 'JavaScript'`,
  ];

  for (const m of migrations) {
    await pool.query(m);
  }

  console.log('✅ Database tables initialized');
};

module.exports = { createTables };
