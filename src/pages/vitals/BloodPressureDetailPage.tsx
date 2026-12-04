import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { vitalsApi } from '../../services/endpoints';
import { evaluateBloodPressure } from '../../utils/healthEvaluators';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';
import { QuickLogVitalsModal } from '../../components/common/QuickLogVitalsModal';

export function BloodPressureDetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [logOpen, setLogOpen] = useState(false);

  const id = { user_id: user?.id, email: user?.email || '' };
  const bpQ = useQuery({
    queryKey: ['bp-detail', user?.id],
    queryFn: () => vitalsApi.getBloodPressure(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });
  const guidanceQ = useQuery({
    queryKey: ['bp-guidance', user?.id],
    queryFn: () => vitalsApi.getBpDetails(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const latest = bpQ.data?.latest;
  const g = guidanceQ.data;
  const evalMeta = evaluateBloodPressure(latest?.systolic, latest?.diastolic);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blood Pressure Monitor"
        subtitle="AHA/ACC systolic & diastolic evaluation and history"
        backTo={() => navigate('/vitals')}
        action={
          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Log Blood Pressure
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Latest Reading</p>
          <p className="text-3xl font-extrabold mt-1">{latest?.formatted || g?.current_display || '--/-- mmHg'}</p>
          <div className="mt-2">
            <StatusPill
              label={g?.status_title || evalMeta.statusTitle}
              tone={evalMeta.urgency === 'MEDICAL_ATTENTION' ? 'critical' : evalMeta.urgency === 'NEEDS_IMPROVEMENT' ? 'warning' : 'optimal'}
            />
          </div>
        </SurfaceCard>
        <SurfaceCard className="md:col-span-2 space-y-2">
          <h4 className="font-bold text-sm">Clinical Guidance</h4>
          <p className="text-sm text-[var(--vs-text-muted)]">
            {g?.explanation || 'Record your systolic and diastolic reading to evaluate hypertension or hypotension risk.'}
          </p>
          {g?.recommended_activity && <p className="text-xs font-semibold text-[var(--vs-primary)]">{g.recommended_activity}</p>}
          {g?.lifestyle_tip && <p className="text-xs text-[var(--vs-text-muted)]">{g.lifestyle_tip}</p>}
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-3">Measurement History</h3>
        {(bpQ.data?.history?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No blood pressure readings recorded yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {bpQ.data!.history.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <span className="font-bold">{item.formatted}</span>
                  <span className="text-xs text-[var(--vs-text-muted)] ml-2">{item.source}</span>
                </div>
                <div className="text-right">
                  <StatusPill label={item.status} />
                  <p className="text-[11px] text-[var(--vs-text-muted)] mt-1">{item.recorded_at}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>

      {user?.email && (
        <QuickLogVitalsModal
          open={logOpen}
          mode="blood_pressure"
          userId={user.id}
          email={user.email}
          onClose={() => setLogOpen(false)}
          onSaved={() => {
            void qc.invalidateQueries({ queryKey: ['bp-detail'] });
            void qc.invalidateQueries({ queryKey: ['bp-guidance'] });
            void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
          }}
        />
      )}
    </div>
  );
}
