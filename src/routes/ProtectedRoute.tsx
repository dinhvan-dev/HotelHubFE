import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore, selectIsAuthenticated } from '../stores';

export const ProtectedRoute: React.FC = () => {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    // Lưu lại đầy đủ pathname + search query để sau khi login đưa nhân viên về đúng vị trí
    const targetUrl = location.pathname + location.search;
    const redirectParam = encodeURIComponent(targetUrl);

    return <Navigate to={`/login?redirect=${redirectParam}`} state={{ from: location }} replace />;
  }

  return <Outlet />;
};
