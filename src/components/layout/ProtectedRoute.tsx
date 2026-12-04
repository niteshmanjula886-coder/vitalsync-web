import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, onboardingCompleted } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[var(--vs-primary)] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-[var(--vs-text-muted)]">Syncing your VitalSync profile...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={onboardingCompleted ? '/login' : '/onboarding'} replace />;
  }

  return <Outlet />;
}
