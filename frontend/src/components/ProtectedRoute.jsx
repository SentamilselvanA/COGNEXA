import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ASSESSMENT_EXEMPT = ['/assessment', '/dashboard', '/profile', '/resume'];

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  // Gate: redirect to assessment if not completed and trying to access learning routes
  const isLearningRoute = location.pathname.startsWith('/learn');
  const assessmentDone = user.assessment_completed;
  if (isLearningRoute && !assessmentDone) {
    return <Navigate to="/assessment" replace />;
  }

  return children;
}
