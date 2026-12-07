import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingSkeleton } from '../common/LoadingSkeleton';

export function ProtectedRoute({ children }) {
  const { canAccessApp, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-bg p-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (!canAccessApp) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
