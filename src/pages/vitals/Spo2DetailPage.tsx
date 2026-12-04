import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { vitalsApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';
import { QuickLogVitalsModal } from '../../components/common/QuickLogVitalsModal';

export function Spo2DetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [logOpen, setLogOpen] = useState(false);

  const id = { user_id: user?.id, email: user?.email || '' };
  const spo2Q = useQuery({
    queryKey: ['spo2-detail', user?.id],
    queryFn: () => vitalsApi.getSpo2(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });
  const guidanceQ = useQuery({
    queryKey: ['spo2-guidance', user?.id],
    queryFn: () => vitalsApi.getSpo2Details(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const latest = spo2Q.data?.latest;
  const g = guidanceQ.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="SpO2 Blood Oxygen"
        subtitle="Peripheral oxygen saturation logs and hypoxia screening thresholds"
        backTo={() => navigate('/vitals')}
        action={
          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Log SpO2
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Current Saturation</p>
          <p className="text-3xl font-extrabold mt-1">{latest?.formatted || g?.current_display || '--%'}</p>
          <div className="mt-2">
            <StatusPill
              label={g?.status_title || latest?.status || 'No Data'}
              tone={g?.urgency === 'MEDICAL_ATTENTION' ? 'critical' : 'optimal'}
            />
          </div>
        </SurfaceCard>
        <SurfaceCard className="md:col-span-2 space-y-2">
          <h4 className="font-bold text-sm">Clinical Context</h4>
          <p className="text-sm text-[var(--vs-text-muted)]">
            {g?.explanation || 'Healthy blood oxygen saturation generally falls between 95% and 100%.'}
          </p>
          {g?.lifestyle_tip && <p className="text-xs font-medium text-[var(--vs-primary)]">{g.lifestyle_tip}</p>}
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-3">SpO2 History</h3>
        {(spo2Q.data?.history?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No SpO2 logs yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {spo2Q.data!.history.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <span className="font-bold">{item.formatted}</span>
                  <span className="text-xs text-[var(--vs-text-muted)] ml-2">{item.source}</span>
                </div>
                <div className="text-right">
                  <StatusPill label={item.status} tone={item.percentage < 92 ? 'critical' : 'optimal'} />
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
          mode="spo2"
          userId={user.id}
          email={user.email}
          onClose={() => setLogOpen(false)}
          onSaved={() => {
            void qc.invalidateQueries({ queryKey: ['spo2-detail'] });
            void qc.invalidateQueries({ queryKey: ['spo2-guidance'] });
            void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
          }}
        />
      )}
    </div>
  );
}
