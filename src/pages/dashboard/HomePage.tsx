import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Droplets,
  Footprints,
  HeartPulse,
  Moon,
  Plus,
  RefreshCw,
  Sparkles,
  Wind,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { activityApi, aiApi, vitalsApi } from '../../services/endpoints';
import { extractApiError } from '../../services/apiClient';
import { SurfaceCard, StatusPill } from '../../components/common/Cards';
import { QuickLogVitalsModal, type QuickVitalMode } from '../../components/common/QuickLogVitalsModal';

export function HomePage() {
  const { user, appSettings } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [logMode, setLogMode] = useState<QuickVitalMode | null>(null);

  const identity = { user_id: user?.id, email: user?.email || '' };

  const summaryQ = useQuery({
    queryKey: ['vitals-summary', user?.id, user?.email],
    queryFn: () => vitalsApi.getSummary(identity).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const activityQ = useQuery({
    queryKey: ['activity-summary', user?.email],
    queryFn: () => activityApi.getSummary(user?.email || '').then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const aiInsightQ = useQuery({
    queryKey: ['ai-daily-insight', user?.id],
    queryFn: () => aiApi.getDailyInsight(user?.id || 0).then((r) => r.data),
    enabled: Boolean(user?.id && appSettings?.ai_insights !== false),
  });

  const s = summaryQ.data?.summary;
  const act = activityQ.data?.summary;
  const wellnessScore = summaryQ.data?.wellness_score ?? 0;
  const wellnessStatus = summaryQ.data?.wellness_status ?? 'No data recorded';

  return (
    <div className="space-y-6">
      {summaryQ.isError && (
        <div className="p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-rose-600 dark:text-rose-300">
            {extractApiError(summaryQ.error)}
          </p>
          <button
            type="button"
            onClick={() => {
              void summaryQ.refetch();
              void activityQ.refetch();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* Hero Row: Wellness Score + AI Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          onClick={() => navigate('/reports/weekly')}
          className="lg:col-span-5 rounded-3xl p-6 cursor-pointer border border-purple-500/20 bg-[var(--vs-wellness-bg)] text-white shadow-lg flex flex-col justify-between transition-transform hover:scale-[1.005]"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-200/80">
                Overall Wellness Score
              </p>
              <h2 className="text-4xl font-extrabold mt-2">{wellnessScore > 0 ? wellnessScore : '--'}</h2>
              <p className="text-sm text-purple-100/90 mt-1">{wellnessStatus}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">Weekly Report</span>
          </div>
          <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-purple-100">
            <span>Goal: {user?.primary_goal || 'Improve Fitness'}</span>
            <span>Tap for breakdown</span>
          </div>
        </div>

        <SurfaceCard className="lg:col-span-7 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base">
                  {aiInsightQ.data?.insight?.title || 'Daily Clinical AI Insight'}
                </h3>
                <p className="text-xs text-[var(--vs-text-muted)]">Telemetry-grounded recommendations</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/ai/chat')}
              className="px-3.5 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold hover:opacity-95"
            >
              Ask AI
            </button>
          </div>
          <p className="text-sm leading-relaxed text-[var(--vs-text-muted)] my-4">
            {appSettings?.ai_insights === false
              ? 'AI Insights are paused in Privacy & Security settings.'
              : aiInsightQ.isLoading
                ? 'Analyzing your latest vitals, sleep, steps & hydration...'
                : aiInsightQ.data?.insight?.summary ||
                  'Log vitals, sleep, or hydration today to unlock personalized AI clinical observations.'}
          </p>
          {aiInsightQ.data?.insight?.actionable_advice && (
            <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)] border border-[var(--vs-border)] text-xs font-medium">
              Tip: {aiInsightQ.data.insight.actionable_advice}
            </div>
          )}
        </SurfaceCard>
      </div>

      {/* Primary Biometrics Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold">Core Biometrics</h3>
          <button
            type="button"
            onClick={() => navigate('/vitals')}
            className="text-xs font-semibold text-[var(--vs-primary)] hover:underline"
          >
            Open Vitals Hub
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <SurfaceCard onClick={() => navigate('/vitals/heart-rate')}>
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                <HeartPulse className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLogMode('heart_rate');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--vs-surface-alt)] text-xs font-semibold hover:bg-[var(--vs-mint)]"
              >
                <Plus className="w-3.5 h-3.5" /> Log
              </button>
            </div>
            <p className="text-xs text-[var(--vs-text-muted)] mt-4">Heart Rate</p>
            <p className="text-2xl font-bold mt-1">{s?.heart_rate?.has_data ? `${s.heart_rate.bpm} BPM` : '-- BPM'}</p>
            <div className="mt-2">
              <StatusPill label={s?.heart_rate?.status || 'Tap to log'} tone={s?.heart_rate?.has_data ? 'optimal' : 'neutral'} />
            </div>
          </SurfaceCard>

          <SurfaceCard onClick={() => navigate('/vitals/spo2')}>
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center">
                <Wind className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLogMode('spo2');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--vs-surface-alt)] text-xs font-semibold hover:bg-[var(--vs-mint)]"
              >
                <Plus className="w-3.5 h-3.5" /> Log
              </button>
            </div>
            <p className="text-xs text-[var(--vs-text-muted)] mt-4">Blood Oxygen (SpO2)</p>
            <p className="text-2xl font-bold mt-1">{s?.spo2?.has_data ? `${s.spo2.percentage}%` : '--%'}</p>
            <div className="mt-2">
              <StatusPill label={s?.spo2?.status || 'Tap to log'} tone={s?.spo2?.has_data ? 'optimal' : 'neutral'} />
            </div>
          </SurfaceCard>

          <SurfaceCard onClick={() => navigate('/vitals/blood-pressure')}>
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLogMode('blood_pressure');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--vs-surface-alt)] text-xs font-semibold hover:bg-[var(--vs-mint)]"
              >
                <Plus className="w-3.5 h-3.5" /> Log
              </button>
            </div>
            <p className="text-xs text-[var(--vs-text-muted)] mt-4">Blood Pressure</p>
            <p className="text-2xl font-bold mt-1">
              {s?.blood_pressure?.has_data ? s.blood_pressure.text : '--/-- mmHg'}
            </p>
            <div className="mt-2">
              <StatusPill
                label={s?.blood_pressure?.status || 'Tap to log'}
                tone={s?.blood_pressure?.has_data ? 'optimal' : 'neutral'}
              />
            </div>
          </SurfaceCard>

          <SurfaceCard onClick={() => navigate('/vitals/steps')}>
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
                <Footprints className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[var(--vs-text-muted)]">
                Goal {s?.steps?.goal?.toLocaleString() || '8,000'}
              </span>
            </div>
            <p className="text-xs text-[var(--vs-text-muted)] mt-4">Daily Steps</p>
            <p className="text-2xl font-bold mt-1">{(s?.steps?.current ?? 0).toLocaleString()}</p>
            <div className="mt-3 h-2 rounded-full bg-[var(--vs-surface-alt)] overflow-hidden">
              <div
                className="h-full bg-[var(--vs-primary)] transition-all"
                style={{ width: `${Math.min(100, s?.steps?.progress_percent ?? 0)}%` }}
              />
            </div>
          </SurfaceCard>
        </div>
      </div>

      {/* Lifestyle Trackers Row: Activity, Sleep, Hydration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SurfaceCard onClick={() => navigate('/activity/start')}>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-sm">Today&apos;s Activity</h4>
            <Activity className="w-4 h-4 text-[var(--vs-primary)]" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-[var(--vs-surface-alt)]">
              <p className="text-xs text-[var(--vs-text-muted)]">Distance</p>
              <p className="font-bold text-sm mt-0.5">{(act?.distance_km ?? 0).toFixed(2)} km</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--vs-surface-alt)]">
              <p className="text-xs text-[var(--vs-text-muted)]">Calories</p>
              <p className="font-bold text-sm mt-0.5">{act?.calories_burned_kcal?.current ?? 0} kcal</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--vs-surface-alt)]">
              <p className="text-xs text-[var(--vs-text-muted)]">Minutes</p>
              <p className="font-bold text-sm mt-0.5">{act?.active_minutes?.current ?? 0}m</p>
            </div>
          </div>
          <p className="text-xs font-semibold text-[var(--vs-primary)] mt-3">Start GPS Walk / Run / Cycle</p>
        </SurfaceCard>

        <SurfaceCard onClick={() => navigate('/vitals/sleep')}>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-sm">Sleep Tracker</h4>
            <Moon className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl font-bold">{s?.sleep?.duration_formatted || '--'}</p>
          <p className="text-xs text-[var(--vs-text-muted)] mt-1">
            Score: {s?.sleep?.sleep_score ? `${s.sleep.sleep_score}% (${s.sleep.quality})` : 'No sleep logged today'}
          </p>
          <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 mt-3">
            Log Sleep, Stages & Ambient Sounds
          </p>
        </SurfaceCard>

        <SurfaceCard onClick={() => navigate('/vitals/hydration')}>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-sm">Hydration Intake</h4>
            <Droplets className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl font-bold">{s?.hydration?.consumed_ml ?? 0} ml</p>
          <p className="text-xs text-[var(--vs-text-muted)] mt-1">
            Target {s?.hydration?.target_ml ?? 2000} ml ({s?.hydration?.progress_percent ?? 0}%)
          </p>
          <div className="mt-3 h-2 rounded-full bg-[var(--vs-surface-alt)] overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all"
              style={{ width: `${Math.min(100, s?.hydration?.progress_percent ?? 0)}%` }}
            />
          </div>
        </SurfaceCard>
      </div>

      {logMode && user?.email && (
        <QuickLogVitalsModal
          open
          mode={logMode}
          userId={user.id}
          email={user.email}
          onClose={() => setLogMode(null)}
          onSaved={() => {
            void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
          }}
        />
      )}
    </div>
  );
}
