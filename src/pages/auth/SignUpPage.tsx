import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    const res = await signUp({ name: name.trim(), email, password, confirm_password: confirmPassword });
    setLoading(false);
    if (res.ok) {
      navigate('/profile-setup', { replace: true });
    } else {
      setError(res.message || 'Unable to create account');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--vs-primary)] text-white flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold">Create your VitalSync Account</h1>
          <p className="text-sm text-[var(--vs-text-muted)]">Start syncing vitals, workouts, meals & sleep</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--vs-text-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--vs-primary)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
