import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDisplayName } from '../../utils/healthEvaluators';

export function WelcomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = getDisplayName(user).split(' ')[0];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 text-center shadow-xl space-y-6">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Welcome, {firstName}</h1>
          <p className="text-sm text-[var(--vs-text-muted)]">
            Your VitalSync health profile, daily targets, and AI insights workspace are ready.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--vs-surface-alt)] border border-[var(--vs-border)] text-left space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[var(--vs-primary)]">
            <Sparkles className="w-4 h-4" />
            Ready on Web & Android Sync
          </div>
          <p className="text-[var(--vs-text-muted)]">
            Every vital, workout, meal, hydration log, sleep record, and AI conversation syncs seamlessly with your MySQL account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/', { replace: true })}
          className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm hover:opacity-95"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
