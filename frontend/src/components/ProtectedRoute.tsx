import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from './StateViews';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading, isAuthEnabled } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9]">
        <LoadingState message="Verifying coordinator session..." />
      </div>
    );
  }

  if (isAuthEnabled && !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
