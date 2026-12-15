import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AccessDeniedPage from '../pages/AccessDeniedPage';

/**
 * Returns the verified server-side dashboard path for a given user.
 */
export function getDashboardPathForUser(user) {
  if (!user) return '/login';
  if (user.role === 'admin') return '/dashboard/admin';
  if (user.role === 'vendor') {
    return user.isApproved ? '/dashboard/vendor' : '/access-denied?reason=pending';
  }
  if (user.role === 'gardener') {
    return user.isApproved ? '/dashboard/gardener' : '/access-denied?reason=pending';
  }
  return '/dashboard/customer';
}

function ProtectedRoute({
  allowedRoles,
  requireApproval = false,
  apiStatus = 'checking',
  children,
}) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream/60 text-forest gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-leaf" />
        <span className="text-sm font-medium">Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <AccessDeniedPage reason="unauthorized" apiStatus={apiStatus} />;
  }

  if (requireApproval && !user.isApproved) {
    return <AccessDeniedPage reason="pending_approval" apiStatus={apiStatus} />;
  }

  return children;
}

export default ProtectedRoute;
