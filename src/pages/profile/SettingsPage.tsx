import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme, type ThemeMode } from '../../context/ThemeContext';
import { authApi, profileApi } from '../../services/endpoints';
import { extractApiError } from '../../services/apiClient';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

export function SettingsPage() {
  const { user, appSettings, refreshUserBundle, autoLogoutEnabled, sessionTimeoutMinutes, setSessionTimeoutConfig } = useAuth();
  const { mode, setThemeMode } = useTheme();
  const navigate = useNavigate();

  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);

  const id = { user_id: user?.id, email: user?.email || '' };

  const updateBackendSetting = async (patch: Record<string, unknown>) => {
    if (!user?.email) return;
    await profileApi.updateAppSettings({ ...id, ...patch });
    await refreshUserBundle();
  };

  const handleChangePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setPwdMsg(null);
    if (newPwd !== confirmPwd) {
      setPwdMsg('New passwords do not match.');
      return;
    }
    try {
      const res = await authApi.changePassword({
        email: user.email,
        current_password: curPwd,
        new_password: newPwd,
        confirm_password: confirmPwd,
      });
      setPwdMsg(res.data.message || 'Password updated successfully.');
      setCurPwd('');
      setNewPwd('');
      setConfirmPwd('');
    } catch (err) {
      setPwdMsg(extractApiError(err, 'Unable to change password'));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="App Settings & Security" subtitle="Appearance, unit system, notifications, auto-logout & password" backTo={() => navigate('/profile')} />

      <SurfaceCard className="space-y-4">
        <h3 className="font-bold text-base">Appearance & Theme</h3>
        <div className="flex flex-wrap gap-2">
          {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setThemeMode(m);
                void updateBackendSetting({ dark_mode: m === 'dark' });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize border ${
                mode === m
                  ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                  : 'border-[var(--vs-border)] bg-[var(--vs-bg)]'
              }`}
            >
              {m} Mode
            </button>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard className="space-y-3">
        <h3 className="font-bold text-base">Preferences & Session Security</h3>
        {[
          {
            label: 'Push Notifications',
            val: appSettings?.push_notifications ?? true,
            onToggle: () => updateBackendSetting({ push_notifications: !(appSettings?.push_notifications ?? true) }),
          },
          {
            label: 'Vital Threshold Alerts',
            val: appSettings?.vital_alerts ?? true,
            onToggle: () => updateBackendSetting({ vital_alerts: !(appSettings?.vital_alerts ?? true) }),
          },
          {
            label: 'Daily Health Reminders',
            val: appSettings?.daily_reminders ?? true,
            onToggle: () => updateBackendSetting({ daily_reminders: !(appSettings?.daily_reminders ?? true) }),
          },
          {
            label: `Inactivity Auto-Logout (${sessionTimeoutMinutes} min)`,
            val: autoLogoutEnabled,
            onToggle: () => setSessionTimeoutConfig(!autoLogoutEnabled, sessionTimeoutMinutes),
          },
        ].map((row) => (
          <div key={row.label} className="py-2 flex items-center justify-between border-b border-[var(--vs-border)] last:border-b-0">
            <span className="text-sm font-medium">{row.label}</span>
            <button
              type="button"
              onClick={row.onToggle}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold ${
                row.val ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
              }`}
            >
              {row.val ? 'ON' : 'OFF'}
            </button>
          </div>
        ))}
      </SurfaceCard>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-4">Change Password</h3>
        <form onSubmit={handleChangePwd} className="space-y-3">
          <input
            type="password"
            value={curPwd}
            onChange={(e) => setCurPwd(e.target.value)}
            placeholder="Current Password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
            required
          />
          <input
            type="password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            placeholder="New Password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
            required
          />
          <input
            type="password"
            value={confirmPwd}
            onChange={(e) => setConfirmPwd(e.target.value)}
            placeholder="Confirm New Password"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
            required
          />
          {pwdMsg && <p className="text-xs font-semibold text-[var(--vs-primary)]">{pwdMsg}</p>}
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Update Password
          </button>
        </form>
      </SurfaceCard>
    </div>
  );
}
