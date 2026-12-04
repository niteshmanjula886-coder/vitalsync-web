import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, HeartPulse } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const { login, isAuthenticated, consumeExpiredMessage } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expiredNotice, setExpiredNotice] = useState<string | null>(null);

  useEffect(() => {
    const msg = consumeExpiredMessage();
    if (msg) setExpiredNotice(msg);
  }, [consumeExpiredMessage]);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) {
      navigate('/', { replace: true });
    } else {
      setError(res.message || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--vs-primary)] text-white flex items-center justify-center shadow-sm">
            <HeartPulse className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold">Welcome back to VitalSync</h1>
          <p className="text-sm text-[var(--vs-text-muted)]">Sign in to access your vitals, fitness & AI telemetry</p>
        </div>

        {expiredNotice && (
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{expiredNotice}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--vs-primary)]"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)]">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[var(--vs-primary)] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pr-11 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--vs-primary)]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--vs-text-muted)]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--vs-text-muted)]">
          New to VitalSync?{' '}
          <Link to="/signup" className="font-semibold text-[var(--vs-primary)] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
