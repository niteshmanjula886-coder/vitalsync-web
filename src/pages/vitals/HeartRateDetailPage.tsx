import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { vitalsApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';
import { QuickLogVitalsModal } from '../../components/common/QuickLogVitalsModal';

export function HeartRateDetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week');
  const [logOpen, setLogOpen] = useState(false);

  const id = { user_id: user?.id, email: user?.email || '' };

  const hrQ = useQuery({
    queryKey: ['hr-detail', user?.id],
    queryFn: () => vitalsApi.getHeartRate(id).then((r) => r.data.heart_rate),
    enabled: Boolean(user?.email),
  });

  const analyticsQ = useQuery({
    queryKey: ['hr-analytics', user?.id, timeframe],
    queryFn: () => vitalsApi.getVitalAnalytics({ ...id, timeframe }).then((r) => r.data.data),
    enabled: Boolean(user?.email),
  });

  const guidanceQ = useQuery({
    queryKey: ['hr-guidance', user?.id],
    queryFn: () => vitalsApi.getHrDetails(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const hr = hrQ.data;
  const g = guidanceQ.data;
  const analytics = analyticsQ.data;
  const chartData =
    analytics?.trend_days?.some((d) => d.has_data)
      ? analytics.trend_days.map((d) => ({ label: d.day, bpm: d.bpm ?? 0 }))
      : (hr?.chart_points ?? []).map((p) => ({ label: p.time, bpm: p.bpm }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Heart Rate Analytics"
        subtitle="Resting BPM, clinical zones, and longitudinal heart rate trends"
        backTo={() => navigate('/vitals')}
        action={
          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Log Heart Rate
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Latest Reading</p>
          <p className="text-3xl font-extrabold mt-1">{g?.current_display || (hr?.current_bpm ? `${hr.current_bpm} BPM` : '--')}</p>
          <div className="mt-2">
            <StatusPill label={g?.status_title || hr?.status || 'No Data'} tone={g?.urgency === 'MEDICAL_ATTENTION' ? 'critical' : 'optimal'} />
          </div>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Resting Avg</p>
          <p className="text-2xl font-bold mt-1">{analytics?.resting_bpm ?? hr?.resting_bpm ?? '--'} BPM</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Range (Min / Max)</p>
          <p className="text-2xl font-bold mt-1">
            {analytics?.lowest_bpm ?? hr?.min_bpm ?? '--'} / {analytics?.highest_bpm ?? hr?.max_bpm ?? '--'}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Period Mean</p>
          <p className="text-2xl font-bold mt-1">{analytics?.average_bpm ?? hr?.avg_bpm ?? '--'} BPM</p>
        </SurfaceCard>
      </div>

      <SurfaceCard className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">BPM Trend</h3>
          <div className="flex gap-1.5">
            {(['day', 'week', 'month'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                  timeframe === tf ? 'bg-[var(--vs-primary)] text-white' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-[var(--vs-text-muted)]">
              No heart rate trend readings recorded yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} />
                <YAxis domain={[40, 180]} tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} />
                <Tooltip />
                <Area type="monotone" dataKey="bpm" stroke="#e11d48" fill="#e11d48" fillOpacity={0.18} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        {analytics?.ai_insight && (
          <p className="text-xs text-[var(--vs-text-muted)] bg-[var(--vs-surface-alt)] p-3 rounded-xl">{analytics.ai_insight}</p>
        )}
      </SurfaceCard>

      {g && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SurfaceCard className="space-y-2">
            <h4 className="font-bold text-sm">Clinical Assessment</h4>
            <p className="text-sm text-[var(--vs-text-muted)] leading-relaxed">{g.explanation || 'Log heart rate readings to view clinical interpretation.'}</p>
            {g.recommended_activity && (
              <p className="text-xs font-medium text-[var(--vs-primary)] pt-2">Recommended Activity: {g.recommended_activity}</p>
            )}
            {g.lifestyle_tip && <p className="text-xs text-[var(--vs-text-muted)]">Lifestyle Tip: {g.lifestyle_tip}</p>}
          </SurfaceCard>
          <SurfaceCard>
            <h4 className="font-bold text-sm mb-3">Recent Logs</h4>
            {g.recent_logs.length === 0 ? (
              <p className="text-xs text-[var(--vs-text-muted)]">No logs yet.</p>
            ) : (
              <div className="space-y-2">
                {g.recent_logs.map((l) => (
                  <div key={l.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--vs-surface-alt)]">
                    <span className="font-semibold">{l.value}</span>
                    <span className="text-[var(--vs-text-muted)]">{l.status} · {l.date}</span>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}

      {user?.email && (
        <QuickLogVitalsModal
          open={logOpen}
          mode="heart_rate"
          userId={user.id}
          email={user.email}
          onClose={() => setLogOpen(false)}
          onSaved={() => {
            void qc.invalidateQueries({ queryKey: ['hr-detail'] });
            void qc.invalidateQueries({ queryKey: ['hr-guidance'] });
            void qc.invalidateQueries({ queryKey: ['hr-analytics'] });
            void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
          }}
        />
      )}
    </div>
  );
}
