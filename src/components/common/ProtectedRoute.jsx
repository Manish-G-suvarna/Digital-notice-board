import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ allowedRoles = ['user', 'student', 'admin'], children }) {
  const { isAuthenticated, userProfile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen label="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const rawRole = userProfile?.role || 'user';
  const normalizedRole = rawRole === 'student' ? 'user' : rawRole;

  if (!allowedRoles.includes(rawRole) && !allowedRoles.includes(normalizedRole)) {
    return <Navigate to={rawRole === 'admin' ? '/admin' : '/student'} replace />;
  }

  return children;
}
