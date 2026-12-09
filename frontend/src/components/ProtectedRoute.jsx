import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../routes/routeConfig';

function ProtectedRoute({ isAuthenticated, userRole, allowedRoles, children }) {
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{
          notice: 'Please sign in to access that page.',
          from: location.pathname,
        }}
      />
    );
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    if (userRole === 'ROLE_ADMIN') {
      return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
    }
    return (
      <Navigate
        to={ROUTES.DASHBOARD}
        replace
        state={{ notice: 'Access Denied: Administrator privileges required.' }}
      />
    );
  }

  return children || <Outlet />;
}

export default ProtectedRoute;
