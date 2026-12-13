import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStamphy } from '../store/StamphyContext';
import { UserRole } from '../types/stamphy';

interface RequireRoleProps {
  role: UserRole;
  children: React.ReactNode;
}

export const RequireRole: React.FC<RequireRoleProps> = ({ role, children }) => {
  const { currentUser, isBootstrapping } = useStamphy();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="min-h-screen bg-[#F1F3F2] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E1E5E2] rounded-xl px-5 py-3 text-sm text-[#777F79] shadow-xs">
          Loading your Stamphy session...
        </div>
      </div>
    );
  }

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
