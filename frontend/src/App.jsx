import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

import Dashboard from './pages/dashboard/Dashboard';
import History from './pages/dashboard/History';
import Profile from './pages/dashboard/Profile';

import Resume from './pages/resume/Resume';

import InterviewSetup from './pages/interview/InterviewSetup';
import InterviewScreen from './pages/interview/InterviewScreen';
import InterviewResults from './pages/interview/InterviewResults';

import AptitudeAssessment from './pages/learn/aptitude/AptitudeAssessment';
import LearningDashboard from './pages/learn/LearningDashboard';
import AptitudePractice from './pages/learn/aptitude/AptitudePractice';
import MCQPractice from './pages/learn/mcq/MCQPractice';
import CodingPractice from './pages/learn/coding/CodingPractice';
import AIAssistant from './pages/learn/assistant/AIAssistant';

import AdminPanel from './pages/admin/AdminPanel';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(15,23,42,0.95)',
                color: '#f1f5f9',
                border: '1px solid rgba(148,163,184,0.1)',
                borderRadius: '14px',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(124,58,237,0.1)',
                fontSize: '14px',
                fontFamily: 'Plus Jakarta Sans, Inter, sans-serif',
              },
              success: { iconTheme: { primary: '#a855f7', secondary: '#fff' } },
              error: { iconTheme: { primary: '#f87171', secondary: '#fff' } },
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Assessment — protected but outside AppLayout (full screen) */}
            <Route path="/assessment" element={
              <ProtectedRoute>
                <AptitudeAssessment />
              </ProtectedRoute>
            } />

            {/* App Shell */}
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              {/* Core */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/history" element={<History />} />
              <Route path="/profile" element={<Profile />} />

              {/* Interview */}
              <Route path="/interview/setup" element={<InterviewSetup />} />
              <Route path="/interview/:id" element={<InterviewScreen />} />
              <Route path="/interview/:id/results" element={<InterviewResults />} />

              {/* Learning Hub */}
              <Route path="/learn" element={<LearningDashboard />} />
              <Route path="/learn/aptitude" element={<AptitudePractice />} />
              <Route path="/learn/mcq" element={<MCQPractice />} />
              <Route path="/learn/coding" element={<CodingPractice />} />
              <Route path="/learn/assistant" element={<AIAssistant />} />

              {/* Admin */}
              <Route path="/admin" element={
                <ProtectedRoute adminOnly>
                  <AdminPanel />
                </ProtectedRoute>
              } />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
