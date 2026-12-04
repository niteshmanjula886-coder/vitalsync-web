import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LogOut, Monitor } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function PrivacySecurityPage() {
  const { user, appSettings, refreshUserBundle } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const sessionsQ = useQuery({
    queryKey: ['login-sessions', user?.id],
    queryFn: () => profileApi.getLoginSessions(id).then((r) => r.data.sessions),
    enabled: Boolean(user?.email),
  });

  const aiEnabled = appSettings?.ai_insights ?? appSettings?.ai_insights_enabled ?? true;
  const analyticsEnabled = appSettings?.usage_analytics ?? appSettings?.user_analytics_enabled ?? false;

  const toggleSetting = async (patch: { ai_insights?: boolean; usage_analytics?: boolean }) => {
    if (!user?.email) return;
    await profileApi.updateAppSettings({ ...id, ...patch });
    await refreshUserBundle();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Privacy & Active Sessions" subtitle="Control AI insights telemetry, analytics, and signed-in devices" backTo={() => navigate('/profile')} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SurfaceCard className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm">Personalized AI Health Insights</h3>
            <p className="text-xs text-[var(--vs-text-muted)] mt-1">Analyze vitals & sleep logs to display dashboard coaching</p>
          </div>
          <button
            type="button"
            onClick={() => toggleSetting({ ai_insights: !aiEnabled })}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              aiEnabled ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
            }`}
          >
            {aiEnabled ? 'Enabled' : 'Disabled'}
          </button>
        </SurfaceCard>

        <SurfaceCard className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm">Anonymous Usage Analytics</h3>
            <p className="text-xs text-[var(--vs-text-muted)] mt-1">Help improve VitalSync performance diagnostics</p>
          </div>
          <button
            type="button"
            onClick={() => toggleSetting({ usage_analytics: !analyticsEnabled })}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              analyticsEnabled ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
            }`}
          >
            {analyticsEnabled ? 'Enabled' : 'Disabled'}
          </button>
        </SurfaceCard>
      </div>

      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-base">Login Sessions</h3>
          <button
            type="button"
            onClick={async () => {
              await profileApi.logoutOtherSessions(id);
              void qc.invalidateQueries({ queryKey: ['login-sessions'] });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout Other Sessions
          </button>
        </div>

        {(sessionsQ.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No login session records found.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {sessionsQ.data!.map((s) => (
              <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Monitor className="w-4 h-4 text-[var(--vs-primary)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{s.device_name || 'Device Session'}</p>
                    <p className="text-xs text-[var(--vs-text-muted)]">
                      {s.ip_address || '--'} · {s.last_active || 'Active'}
                    </p>
                  </div>
                </div>
                {s.is_current && <StatusPill label="Current" tone="optimal" />}
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
