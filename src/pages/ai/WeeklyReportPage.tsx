import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { aiApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function WeeklyReportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const id = { user_id: user?.id, email: user?.email || '' };

  const repQ = useQuery({
    queryKey: ['weekly-report', user?.id],
    queryFn: () => aiApi.getWeeklyReport(id).then((r) => r.data.report || r.data.data),
    enabled: Boolean(user?.email),
  });

  const rep = repQ.data;
  const bd = rep?.vital_performance_breakdown;
  const exec = rep?.executive_summary;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Clinical Health Report"
        subtitle={rep ? `${rep.week_start_date} to ${rep.week_end_date}` : '7-day comprehensive evaluation'}
        backTo={() => navigate('/ai')}
        action={
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Printer className="w-4 h-4" /> Export / Print PDF
          </button>
        }
      />

      <SurfaceCard className="bg-[var(--vs-wellness-bg)] text-white border-purple-500/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-purple-200">Overall Wellness Score</p>
            <p className="text-5xl font-extrabold mt-2">{bd?.overall_wellness_score ?? rep?.wellness_score ?? 0}</p>
            <p className="text-sm text-purple-100 mt-1">{bd?.overall_status || rep?.category_label || 'Summary'}</p>
          </div>
          <StatusPill label={rep?.performance_category?.toUpperCase() || 'REPORT'} tone="purple" />
        </div>
        <p className="text-sm text-purple-100/90 mt-4 leading-relaxed">
          {exec?.summary || rep?.summary_text || 'Weekly health analytics report.'}
        </p>
      </SurfaceCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Heart Rate', item: bd?.heart_rate },
          { label: 'Blood Pressure', item: bd?.blood_pressure },
          { label: 'SpO2 Oxygen', item: bd?.spo2 },
          { label: 'Sleep Score', item: bd?.sleep },
          { label: 'Hydration', item: bd?.hydration },
          { label: 'Activity & Steps', item: bd?.activity },
        ].map((card) => (
          <SurfaceCard key={card.label}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--vs-text-muted)]">{card.label}</span>
              <StatusPill label={card.item?.status || 'No Data'} />
            </div>
            <p className="text-xl font-bold mt-2">{card.item?.value || '--'}</p>
            <p className="text-xs text-[var(--vs-text-muted)] mt-1">Category Score: {card.item?.score ?? 0}/100</p>
          </SurfaceCard>
        ))}
      </div>

      {(exec?.key_findings?.length || exec?.recommendations?.length) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SurfaceCard>
            <h3 className="font-bold text-base mb-3">Key Findings</h3>
            <ul className="space-y-2 text-sm text-[var(--vs-text-muted)] list-disc pl-5">
              {(exec?.key_findings ?? []).map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          </SurfaceCard>
          <SurfaceCard>
            <h3 className="font-bold text-base mb-3">Clinical Recommendations</h3>
            <ul className="space-y-2 text-sm text-[var(--vs-text-muted)] list-disc pl-5">
              {(exec?.recommendations ?? []).map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
