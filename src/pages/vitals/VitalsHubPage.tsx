import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Bluetooth,
  Calculator,
  Droplets,
  Footprints,
  HeartPulse,
  Moon,
  Plus,
  Trash2,
  Wind,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { vitalsApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';
import { QuickLogVitalsModal, type QuickVitalMode } from '../../components/common/QuickLogVitalsModal';

export function VitalsHubPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [logMode, setLogMode] = useState<QuickVitalMode | null>(null);
  const id = { user_id: user?.id, email: user?.email || '' };

  const summaryQ = useQuery({
    queryKey: ['vitals-summary', user?.id, user?.email],
    queryFn: () => vitalsApi.getSummary(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const readingsQ = useQuery({
    queryKey: ['vitals-readings', user?.id, user?.email],
    queryFn: () => vitalsApi.getReadings({ ...id, limit: 20 }).then((r) => r.data.readings),
    enabled: Boolean(user?.email),
  });

  const s = summaryQ.data?.summary;

  const tiles = [
    {
      title: 'Heart Rate',
      value: s?.heart_rate?.has_data ? `${s.heart_rate.bpm} BPM` : '-- BPM',
      status: s?.heart_rate?.status || 'Tap to view',
      icon: HeartPulse,
      color: 'text-rose-500 bg-rose-500/15',
      route: '/vitals/heart-rate',
      logType: 'heart_rate' as QuickVitalMode,
    },
    {
      title: 'Blood Oxygen (SpO2)',
      value: s?.spo2?.has_data ? `${s.spo2.percentage}%` : '--%',
      status: s?.spo2?.status || 'Tap to view',
      icon: Wind,
      color: 'text-sky-500 bg-sky-500/15',
      route: '/vitals/spo2',
      logType: 'spo2' as QuickVitalMode,
    },
    {
      title: 'Blood Pressure',
      value: s?.blood_pressure?.has_data ? s.blood_pressure.text : '--/-- mmHg',
      status: s?.blood_pressure?.status || 'Tap to view',
      icon: Activity,
      color: 'text-amber-500 bg-amber-500/15',
      route: '/vitals/blood-pressure',
      logType: 'blood_pressure' as QuickVitalMode,
    },
    {
      title: 'BMI & Body Metrics',
      value: s?.bmi?.value ? `${s.bmi.value.toFixed(1)}` : '--',
      status: s?.bmi?.category || 'Set height/weight',
      icon: Calculator,
      color: 'text-emerald-600 bg-emerald-500/15',
      route: '/vitals/bmi',
    },
    {
      title: 'Steps & Goal',
      value: `${(s?.steps?.current ?? 0).toLocaleString()}`,
      status: `Goal ${(s?.steps?.goal ?? 8000).toLocaleString()}`,
      icon: Footprints,
      color: 'text-emerald-600 bg-[var(--vs-mint)]',
      route: '/vitals/steps',
    },
    {
      title: 'Sleep Analysis',
      value: s?.sleep?.duration_formatted || '--',
      status: s?.sleep?.quality || 'No record',
      icon: Moon,
      color: 'text-purple-500 bg-purple-500/15',
      route: '/vitals/sleep',
    },
    {
      title: 'Hydration Intake',
      value: `${s?.hydration?.consumed_ml ?? 0} ml`,
      status: `${s?.hydration?.progress_percent ?? 0}% of target`,
      icon: Droplets,
      color: 'text-cyan-500 bg-cyan-500/15',
      route: '/vitals/hydration',
    },
    {
      title: 'Connected Devices & BLE',
      value: 'Manage Trackers',
      status: 'Sync Smartwatch / Web BLE',
      icon: Bluetooth,
      color: 'text-indigo-500 bg-indigo-500/15',
      route: '/vitals/devices',
    },
  ];

  const handleDeleteReading = async (readingId: number) => {
    await vitalsApi.deleteReading(readingId, id);
    void qc.invalidateQueries({ queryKey: ['vitals-readings'] });
    void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vital Signs & Trackers"
        subtitle="Inspect clinical trends, log manual measurements, or connect Bluetooth health devices"
        action={
          <button
            type="button"
            onClick={() => setLogMode('heart_rate')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Quick Log Vital
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <SurfaceCard key={t.title} onClick={() => navigate(t.route)}>
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                {t.logType && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLogMode(t.logType!);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--vs-surface-alt)] text-xs font-semibold hover:bg-[var(--vs-mint)]"
                  >
                    + Log
                  </button>
                )}
              </div>
              <p className="text-xs text-[var(--vs-text-muted)] mt-4">{t.title}</p>
              <p className="text-xl font-bold mt-1">{t.value}</p>
              <div className="mt-2">
                <StatusPill label={t.status} />
              </div>
            </SurfaceCard>
          );
        })}
      </div>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-4">Recent Vital Readings</h3>
        {(readingsQ.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No individual vital logs recorded yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {readingsQ.data!.map((r) => (
              <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold capitalize">
                    {r.reading_type.replace('_', ' ')}:{' '}
                    <span className="text-[var(--vs-primary)]">
                      {r.value_text || (r.value_secondary ? `${r.value_numeric}/${r.value_secondary}` : r.value_numeric)}{' '}
                      {r.unit || ''}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--vs-text-muted)]">
                    {r.status_label || 'Recorded'} · {r.source} · {r.recorded_at}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReading(r.id)}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10"
                  title="Delete reading"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>

      {logMode && user?.email && (
        <QuickLogVitalsModal
          open
          mode={logMode}
          userId={user.id}
          email={user.email}
          onClose={() => setLogMode(null)}
          onSaved={() => {
            void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
            void qc.invalidateQueries({ queryKey: ['vitals-readings'] });
          }}
        />
      )}
    </div>
  );
}
