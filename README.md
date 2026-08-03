# Cognexa – AI-Powered Interview Preparation Platform

A full-stack SaaS platform for AI-driven interview preparation, adaptive aptitude learning, coding practice, and technical MCQ training — powered by Groq LLaMA 3.3 70B.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite 8, Tailwind CSS v4, Framer Motion, Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| AI | Groq API (`llama-3.3-70b-versatile`) |
| File Upload | Multer + pdf-parse |

---

## Project Structure

```
COGNEXA/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # PostgreSQL pool
│   │   │   └── groq.js              # Groq SDK instance
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── resumeController.js
│   │   │   ├── interviewController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── aptitudeController.js
│   │   │   ├── mcqController.js
│   │   │   ├── codingController.js
│   │   │   ├── aiAssistantController.js
│   │   │   ├── learningDashboardController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT authenticate + isAdmin
│   │   │   ├── upload.js            # Multer PDF upload
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── schema.js            # Auto-creates + migrates all tables
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── resume.js
│   │   │   ├── interview.js
│   │   │   ├── dashboard.js
│   │   │   ├── aptitude.js
│   │   │   ├── mcq.js
│   │   │   ├── coding.js
│   │   │   ├── aiAssistant.js
│   │   │   ├── learningDashboard.js
│   │   │   └── admin.js
│   │   ├── services/
│   │   │   └── groqService.js       # All Groq API calls
│   │   └── server.js
│   └── uploads/                     # Stored resume PDFs
│
└── frontend/
    └── src/
        ├── components/
        │   ├── layout/
        │   │   ├── AppLayout.jsx
        │   │   └── Sidebar.jsx
        │   ├── ui/
        │   │   ├── Button.jsx
        │   │   ├── Card.jsx
        │   │   ├── Input.jsx
        │   │   ├── Badge.jsx
        │   │   ├── Modal.jsx
        │   │   ├── ProgressBar.jsx
        │   │   └── Skeleton.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ThemeContext.jsx
        ├── lib/
        │   └── api.js               # Axios instance with JWT interceptor
        ├── pages/
        │   ├── Landing.jsx
        │   ├── auth/
        │   │   ├── Login.jsx
        │   │   ├── Register.jsx
        │   │   └── ForgotPassword.jsx
        │   ├── dashboard/
        │   │   ├── Dashboard.jsx
        │   │   ├── History.jsx
        │   │   └── Profile.jsx
        │   ├── resume/
        │   │   └── Resume.jsx
        │   ├── interview/
        │   │   ├── InterviewSetup.jsx
        │   │   ├── InterviewScreen.jsx
        │   │   └── InterviewResults.jsx
        │   ├── learn/
        │   │   ├── LearningDashboard.jsx
        │   │   ├── aptitude/
        │   │   │   ├── AptitudeAssessment.jsx
        │   │   │   └── AptitudePractice.jsx
        │   │   ├── mcq/
        │   │   │   └── MCQPractice.jsx
        │   │   ├── coding/
        │   │   │   └── CodingPractice.jsx
        │   │   └── assistant/
        │   │       └── AIAssistant.jsx
        │   └── admin/
        │       └── AdminPanel.jsx
        └── App.jsx
```

---

## Database Schema (13 Tables)

| Table | Purpose |
|-------|---------|
| `users` | Auth, profile, level, XP, readiness score |
| `resumes` | PDF storage + AI-parsed data |
| `interview_sessions` | AI interview sessions |
| `interview_questions` | Per-question data + AI feedback |
| `practice_streaks` | Daily practice tracking |
| `predefined_questions` | Admin-managed question bank |
| `aptitude_assessments` | Initial 30-question level assessment |
| `aptitude_sessions` | Daily aptitude practice sessions |
| `coding_problems` | Problem bank (topic/difficulty/platform/link) |
| `user_coding_progress` | Solved problems per user |
| `mcq_sessions` | MCQ practice with per-question results |
| `user_progress` | Rolling scores, streaks, weak/strong topics |
| `user_achievements` | Earned badges |
| `daily_tasks` | Auto-generated daily practice plan |
| `ai_chat_history` | Persistent AI assistant conversations |

> Schema auto-migrates on every server start using `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` — safe for existing data.

---

## API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login, returns JWT |
| GET | `/me` | Get current user |
| PUT | `/profile` | Update profile |
| PUT | `/change-password` | Change password |

### Resume — `/api/resume`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload PDF, AI-parse with Groq |
| GET | `/` | Get resume + parsed data |
| DELETE | `/` | Delete resume |
| GET | `/download` | Download PDF |

### Interview — `/api/interview`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/sessions` | Create session + AI-generate questions |
| GET | `/sessions` | List sessions (search, filter, paginate) |
| GET | `/sessions/:id` | Get session + questions |
| PUT | `/questions/:id/answer` | Auto-save answer + bookmark |
| POST | `/sessions/:id/submit` | Submit + AI-evaluate all answers |
| GET | `/sessions/:id/results` | Results + analytics + AI recommendations |
| DELETE | `/sessions/:id` | Delete session |

### Dashboard — `/api/dashboard`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Stats, recent sessions, weekly chart |

### Aptitude — `/api/aptitude`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/assessment/start` | Generate 30-question initial assessment |
| POST | `/assessment/submit` | Submit, score, assign level, award XP |
| POST | `/practice/start` | Start configurable practice session |
| POST | `/practice/submit` | Submit practice, update progress |
| GET | `/history` | Past aptitude sessions |

### MCQ — `/api/mcq`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/topics` | List 14 available topics |
| POST | `/sessions` | Generate MCQ session via Groq |
| POST | `/sessions/submit` | Submit, score, award XP |
| GET | `/history` | Past MCQ sessions |
| GET | `/analytics` | Per-topic average scores |

### Coding — `/api/coding`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/topics` | List 12 DSA topics |
| GET | `/problems` | Problem bank (filter by topic/difficulty) |
| POST | `/solved` | Mark problem solved, award XP |
| GET | `/recommendations` | AI-curated problem recommendations |
| GET | `/stats` | Solved count by difficulty + topic |

### AI Assistant — `/api/ai-assistant`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chat` | Multi-turn AI mentor chat |
| GET | `/history` | Past chat sessions |

### Learning Dashboard — `/api/learn`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Full dashboard: XP, readiness, daily plan, weekly chart, leaderboard |
| GET | `/companies` | List of 10 target companies |
| PUT | `/preferences` | Set target company + preferred language |
| GET | `/leaderboard` | Top 20 users by XP |

### Admin — `/api/admin`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users |
| PUT | `/users/:id/toggle` | Activate/deactivate user |
| GET | `/analytics` | Platform analytics + daily signups chart |
| GET | `/questions` | Predefined questions |
| POST | `/questions` | Add predefined question |
| DELETE | `/questions/:id` | Delete predefined question |

---

## Frontend Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Hero, features, testimonials, FAQ, pricing comparison, dark/light mode |
| `/register` | Register | Form with validation |
| `/login` | Login | JWT auth |
| `/forgot-password` | ForgotPassword | Reset UI |
| `/assessment` | AptitudeAssessment | Full-screen 30-question gate for new users |
| `/dashboard` | Dashboard | Stats, weekly chart, recent sessions, quick actions |
| `/learn` | LearningDashboard | XP, level, readiness score, skill radar, daily tasks, leaderboard, target company |
| `/learn/aptitude` | AptitudePractice | Section/difficulty config, AI questions, detailed results |
| `/learn/mcq` | MCQPractice | 14 topics, topic analytics, per-question explanations |
| `/learn/coding` | CodingPractice | Problem bank, AI recommendations, progress stats |
| `/learn/assistant` | AIAssistant | Persistent multi-turn AI mentor chat |
| `/interview/setup` | InterviewSetup | Company, role, skills, difficulty, type, count |
| `/interview/:id` | InterviewScreen | Timer, navigator, bookmarks, auto-save |
| `/interview/:id/results` | InterviewResults | Radar + bar charts, per-question AI feedback |
| `/history` | History | Search, filter, paginate, retake, delete |
| `/resume` | Resume | PDF upload, AI parsing display |
| `/profile` | Profile | Edit info, change password |
| `/admin` | AdminPanel | Users, analytics, predefined questions |

---

## Groq AI Features

| Feature | Prompt Type | Output |
|---------|-------------|--------|
| Interview Question Generation | Role + skills + difficulty | JSON array of questions |
| Answer Evaluation | Question + user answer | Score, strengths, weaknesses, improved answer |
| Resume Parsing | Raw PDF text | Name, skills, education, experience |
| AI Recommendations | Role + weak areas | Study resources, focus areas |
| Aptitude Questions | Sections + difficulty | MCQ with options + explanation |
| MCQ Generation | Topic + difficulty | MCQ with options + explanation |
| Coding Recommendations | Level + weak topics + company | Problem list with links |
| Daily Plan Generation | User level | Structured daily task plan |
| AI Assistant Chat | Multi-turn conversation | Mentor-style guidance |

> All Groq calls go through the backend. The API key is never exposed to the frontend.

---

## Gamification System

| Feature | Details |
|---------|---------|
| XP Points | Earned on every activity (assessment, practice, solving problems) |
| User Levels | Beginner → Intermediate → Advanced → Expert |
| Badges | `assessment_complete`, `first_interview`, `streak_7`, `streak_30`, `problems_10`, `problems_50`, `mcq_master` |
| Daily Streak | Tracked per calendar day |
| Leaderboard | Top 20 users ranked by XP |
| Interview Readiness Score | 0–100 composite score (aptitude 20% + coding 25% + MCQ 20% + interview 25% + consistency 10%) |

---

## Adaptive Learning

- New users are **gated** to `/assessment` before accessing learning routes
- Assessment scores classify users into **Beginner / Intermediate / Advanced / Expert**
- Daily practice plan is **auto-generated** based on current level and weak topics
- Progress uses a **rolling weighted average** (70% old + 30% new) to smooth fluctuations
- Coding recommendations **exclude already-solved problems**

---

## Setup

### 1. PostgreSQL
```sql
CREATE DATABASE cognexa;
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Fill in your values
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm run dev
```

---

## Environment Variables (`backend/.env`)

```env
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/cognexa
JWT_SECRET=your_super_secret_jwt_key
GROQ_API_KEY=your_groq_api_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Get your free Groq API key at: https://console.groq.com

---

## Creating an Admin User

After registering, run this SQL:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```
Then access `/admin` in the browser.

---

## Known Fixes Applied

| Issue | Fix |
|-------|-----|
| `column "user_level" does not exist` | Schema now runs `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` on startup |
| `Invalid PDF structure` crash | pdf-parse wrapped in try/catch — upload succeeds without text extraction |
| `Cannot set properties of null` on Resume | Single hidden `<input>` always mounted outside conditional branches |
| Groq JSON parse crash on apostrophes | Multi-step repair pipeline in `extractJSON` + retry at lower temperature |
| Server crash on unhandled rejection | Global `unhandledRejection` + `uncaughtException` handlers added |
| Port 5000 EADDRINUSE | Kill existing process: `netstat -ano | findstr :5000` then `taskkill /PID <pid> /F` |

---

## Future Scope (Architecture Ready)

The codebase is modular to support:

- **RAG** with Qdrant vector database
- **Sentence Transformers** for embeddings
- **Voice interviews** with AI avatar
- **Real-time coding interviews**
- **Emotion detection** during interviews
- **Resume ATS scoring**
- **ML topic prediction** based on performance history
- **Placement prediction** model
- **Fine-tuned LLM** integration
- **Company-specific interview simulations**
