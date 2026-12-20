import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PageLoader } from '../components/ui';
import { useAuth } from '../hooks/useAuth';

/** Only signed-in users; others are sent to /login and returned afterwards. */
export function ProtectedRoute() {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();
  if (initializing) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Login/register pages: signed-in users go straight to the dashboard. */
export function GuestRoute() {
  const { isAuthenticated, initializing } = useAuth();
  if (initializing) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/app/dashboard" replace />;
  return <Outlet />;
}
