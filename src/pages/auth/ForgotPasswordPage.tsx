import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { authApi } from '../../services/endpoints';
import { extractApiError } from '../../services/apiClient';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim().toLowerCase(),
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      if (res.data.success) setDone(true);
      else setError(res.data.message || 'Could not reset password');
    } catch (err) {
      setError(extractApiError(err, 'Password reset failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--vs-bg)] p-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 shadow-xl space-y-6">
        {done ? (
          <div className="text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 mx-auto text-[var(--vs-primary)]" />
            <h1 className="text-2xl font-bold">Password Updated</h1>
            <p className="text-sm text-[var(--vs-text-muted)]">
              Your VitalSync password has been reset successfully. You can now sign in with your new credentials.
            </p>
            <Link
              to="/login"
              className="inline-flex w-full justify-center py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold">Reset Password</h1>
              <p className="text-sm text-[var(--vs-text-muted)]">Enter your account email and choose a new password</p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
                  className="w-full px-4 py-3 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm disabled:opacity-60"
              >
                {loading ? 'Updating Password...' : 'Reset Password'}
              </button>
            </form>

            <p className="text-center text-sm text-[var(--vs-text-muted)]">
              <Link to="/login" className="font-semibold text-[var(--vs-primary)] hover:underline">
                Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
