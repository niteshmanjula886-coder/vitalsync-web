import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FileText, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { aiApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function AiAnalyticsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const id = { user_id: user?.id, email: user?.email || '' };

  const reportQ = useQuery({
    queryKey: ['weekly-report', user?.id],
    queryFn: () => aiApi.getWeeklyReport(id).then((r) => r.data.report || r.data.data),
    enabled: Boolean(user?.email),
  });

  const insightQ = useQuery({
    queryKey: ['ai-daily-insight', user?.id],
    queryFn: () => aiApi.getDailyInsight(user?.id || 0).then((r) => r.data.insight),
    enabled: Boolean(user?.id),
  });

  const rep = reportQ.data;
  const trends = rep?.weekly_trends;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Health Analytics & Coaching"
        subtitle="7-day holistic trends across activity, sleep, hydration, and cardiovascular vitals"
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/reports/weekly')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] text-xs font-semibold hover:bg-[var(--vs-surface-alt)]"
            >
              <FileText className="w-4 h-4" /> Weekly Report
            </button>
            <button
              type="button"
              onClick={() => navigate('/ai/chat')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
            >
              <Sparkles className="w-4 h-4" /> Open VitalSync AI
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          onClick={() => navigate('/reports/weekly')}
          className="lg:col-span-5 rounded-3xl p-6 bg-[var(--vs-wellness-bg)] text-white cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-200/80">7-Day Wellness Index</p>
              <p className="text-4xl font-extrabold mt-2">{rep?.wellness_score ?? '--'}</p>
              <p className="text-sm text-purple-100 mt-1">{rep?.category_label || 'Weekly Evaluation'}</p>
            </div>
            <StatusPill label={rep?.performance_category?.toUpperCase() || 'LIVE'} tone="purple" />
          </div>
          <p className="text-xs text-purple-100/80 mt-5">{rep?.summary_text || 'Tap to view full clinical score breakdown.'}</p>
        </div>

        <SurfaceCard className="lg:col-span-7 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">{insightQ.data?.title || 'AI Clinical Briefing'}</h3>
            <button
              type="button"
              onClick={() => void insightQ.refetch()}
              className="p-2 rounded-xl hover:bg-[var(--vs-surface-alt)]"
              title="Refresh insight"
            >
              <RefreshCw className="w-4 h-4 text-[var(--vs-text-muted)]" />
            </button>
          </div>
          <p className="text-sm text-[var(--vs-text-muted)] leading-relaxed">
            {insightQ.data?.summary || 'Keep logging daily vitals and activity to unlock individualized weekly observations.'}
          </p>
          {insightQ.data?.actionable_advice && (
            <div className="p-3 rounded-xl bg-[var(--vs-mint)]/50 text-xs font-medium text-[var(--vs-primary)]">
              Actionable Tip: {insightQ.data.actionable_advice}
            </div>
          )}
        </SurfaceCard>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">7-Day Activity</p>
          <p className="text-xl font-bold mt-1">{trends?.activity?.formatted_value || `${trends?.activity?.total_steps ?? 0} steps`}</p>
          <p className="text-xs text-[var(--vs-primary)] mt-1">{trends?.activity?.status || 'Tracked'}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">7-Day Sleep</p>
          <p className="text-xl font-bold mt-1">{trends?.sleep?.formatted_value || '--'}</p>
          <p className="text-xs text-purple-500 mt-1">{trends?.sleep?.status || 'Weekly avg'}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">7-Day Hydration</p>
          <p className="text-xl font-bold mt-1">{trends?.hydration?.formatted_value || `${trends?.hydration?.total_ml ?? 0} ml`}</p>
          <p className="text-xs text-sky-500 mt-1">{trends?.hydration?.status || 'Weekly intake'}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Heart Rate Range</p>
          <p className="text-xl font-bold mt-1">{trends?.heart_rate?.formatted_value || `${trends?.heart_rate?.avg_bpm ?? '--'} BPM`}</p>
          <p className="text-xs text-rose-500 mt-1">{trends?.heart_rate?.status || 'Cardio trend'}</p>
        </SurfaceCard>
      </div>
    </div>
  );
}
