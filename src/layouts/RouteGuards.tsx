import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStamphy } from '../store/StamphyContext';
import { UserRole } from '../types/stamphy';

interface RequireRoleProps {
  role: UserRole;
  children: React.ReactNode;
}

export const RequireRole: React.FC<RequireRoleProps> = ({ role, children }) => {
  const { currentUser } = useStamphy();
  const location = useLocation();

  if (!currentUser) {
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?returnTo=${returnTo}`} replace />;
  }

  if (currentUser.role !== role) {
    const redirectPath =
      currentUser.role === 'merchant' ? '/merchant/analytics' : '/customer/home';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};
