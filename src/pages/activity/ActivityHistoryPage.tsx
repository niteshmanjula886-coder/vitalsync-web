import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { activityApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function ActivityHistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const email = user?.email || '';

  const sessionsQ = useQuery({
    queryKey: ['activity-sessions', email],
    queryFn: () => activityApi.getSessions(email, undefined, 50).then((r) => r.data.sessions),
    enabled: Boolean(email),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Session History"
        subtitle="Walks, runs, rides, and outdoor sessions saved in MySQL"
        backTo={() => navigate('/activity/start')}
        action={
          (sessionsQ.data?.length ?? 0) > 0 && (
            <button
              type="button"
              onClick={async () => {
                await activityApi.clearHistory(email);
                void qc.invalidateQueries({ queryKey: ['activity-sessions'] });
              }}
              className="px-3.5 py-2 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-semibold hover:bg-rose-500/10"
            >
              Clear All History
            </button>
          )
        }
      />

      <SurfaceCard>
        {(sessionsQ.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No outdoor activity sessions recorded yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {sessionsQ.data!.map((s) => (
              <div key={s.session_uuid || s.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm capitalize">{s.activity_type.toLowerCase()}</span>
                    <StatusPill label={`${s.distance_km.toFixed(2)} km`} tone="optimal" />
                  </div>
                  <p className="text-xs text-[var(--vs-text-muted)] mt-1">
                    {s.duration_formatted || `${Math.round(s.duration_seconds / 60)}m`} · {s.calories_burned} kcal · Pace {s.avg_pace || '--'} · {s.start_time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!s.session_uuid) return;
                    await activityApi.deleteSession(email, s.session_uuid);
                    void qc.invalidateQueries({ queryKey: ['activity-sessions'] });
                  }}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
