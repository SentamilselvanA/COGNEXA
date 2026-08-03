# Cognexa – AI-Powered Interview Preparation Platform

A full-stack SaaS platform for AI-driven interview preparation using Groq LLaMA 3.3 70B.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite, Tailwind CSS, Framer Motion, Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| AI | Groq API (llama-3.3-70b-versatile) |

## Project Structure

```
COGNEXA/
├── backend/
│   ├── src/
│   │   ├── config/        # DB + Groq config
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Auth, upload, error
│   │   ├── models/        # DB schema
│   │   ├── routes/        # Express routes
│   │   ├── services/      # Groq AI service
│   │   └── server.js
│   └── uploads/           # Resume PDFs
└── frontend/
    └── src/
        ├── components/    # UI + layout components
        ├── context/       # Auth + Theme context
        ├── lib/           # Axios instance
        ├── pages/         # All page components
        └── App.jsx
```

## Setup

### 1. PostgreSQL
Create a database named `cognexa`:
```sql
CREATE DATABASE cognexa;
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Fill in your values in .env
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm run dev
```

## Environment Variables (backend/.env)

```env
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/cognexa
JWT_SECRET=your_super_secret_jwt_key
GROQ_API_KEY=your_groq_api_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Get your Groq API key at: https://console.groq.com

## Features

- **Landing Page** – Hero, features, testimonials, FAQ, pricing comparison
- **Auth** – Register, Login, Forgot Password, JWT protected routes
- **Dashboard** – Stats, weekly performance chart, recent sessions, quick actions
- **Resume** – PDF upload, AI parsing (name, skills, education, experience)
- **Interview Setup** – Company, role, skills, difficulty, type, question count
- **Interview Screen** – Timer, progress bar, bookmarks, auto-save, navigator
- **AI Evaluation** – Score/10, strengths, weaknesses, improved answer per question
- **Results** – Radar chart, bar chart, topic scores, AI recommendations
- **History** – Search, filter, retake, delete sessions
- **Profile** – Edit info, change password
- **Admin Panel** – User management, analytics, predefined questions

## Creating an Admin User

After registering, run this SQL:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

## Future Scope (Architecture Ready)

The codebase is modular to support:
- RAG with Qdrant vector database
- Sentence Transformers for embeddings
- Voice interviews
- Fine-tuned LLM integration
- ML topic prediction
