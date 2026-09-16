require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { createTables } = require('./models/schema');
const errorHandler = require('./middleware/errorHandler');

// ── Startup validation ────────────────────────────────────────────────────────
if (!process.env.GROQ_API_KEY) {
  console.warn('❌ GROQ_API_KEY is missing from backend/.env — AI features will not work.');
} else {
  console.log(`✅ Groq model: ${process.env.GROQ_MODEL || 'openai/gpt-oss-120b (default)'}`);
}

// Prevent unhandled promise rejections from crashing the server
process.on('unhandledRejection', (reason) => {
  console.error('⚠️  Unhandled Rejection:', reason?.message || reason);
});
process.on('uncaughtException', (err) => {
  console.error('⚠️  Uncaught Exception:', err.message);
});

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Existing routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/resume', require('./routes/resume'));
app.use('/api/interview', require('./routes/interview'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/admin', require('./routes/admin'));

// New learning routes
app.use('/api/aptitude', require('./routes/aptitude'));
app.use('/api/mcq', require('./routes/mcq'));
app.use('/api/coding', require('./routes/coding'));
app.use('/api/ai-assistant', require('./routes/aiAssistant'));
app.use('/api/learn', require('./routes/learningDashboard'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await createTables();
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
};

start().catch(console.error);
