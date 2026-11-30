import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { Spinner } from '../components/ui/Feedback';

export function ProtectedRoute({ roles }: { roles?: string[] }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Spinner label="Checking your session" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0) {
    const userRoles = user?.roles ?? [];
    const allowed = roles.some((role) => userRoles.includes(role));

    if (!allowed) {
      return <Navigate to="/account" replace />;
    }
  }

  return <Outlet />;
}
