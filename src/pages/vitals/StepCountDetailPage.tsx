import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { activityApi, vitalsApi } from '../../services/endpoints';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

export function StepCountDetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const email = user?.email || '';

  const goalQ = useQuery({
    queryKey: ['step-goal', email],
    queryFn: () => activityApi.getStepGoal(email).then((r) => r.data),
    enabled: Boolean(email),
  });

  const summaryQ = useQuery({
    queryKey: ['vitals-summary', user?.id, email],
    queryFn: () => vitalsApi.getSummary({ user_id: user?.id, email }).then((r) => r.data.summary.steps),
    enabled: Boolean(email),
  });

  const [goalInput, setGoalInput] = useState('8000');
  const [stepsInput, setStepsInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (goalQ.data?.daily_step_goal) setGoalInput(String(goalQ.data.daily_step_goal));
  }, [goalQ.data]);

  const currentSteps = summaryQ.data?.current ?? 0;
  const activeGoal = goalQ.data?.daily_step_goal ?? summaryQ.data?.goal ?? 8000;
  const pct = activeGoal > 0 ? Math.min(100, Math.round((currentSteps / activeGoal) * 100)) : 0;

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const g = Math.max(1000, Math.min(50000, Number(goalInput) || 8000));
    await activityApi.updateStepGoal({ email, daily_step_goal: g });
    setStatusMsg(`Daily step goal updated to ${g.toLocaleString()} steps.`);
    void qc.invalidateQueries({ queryKey: ['step-goal'] });
    void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
  };

  const handleSyncSteps = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = Math.max(0, Number(stepsInput) || 0);
    await activityApi.syncDailySteps({
      email,
      step_count: s,
      target_steps: activeGoal,
      distance_km: Math.round(s * 0.00075 * 100) / 100,
      calories_kcal: Math.round(s * 0.04),
      active_minutes: Math.round(s / 100),
    });
    setStepsInput('');
    setStatusMsg('Daily step count synced to backend.');
    void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Step Count & Goal"
        subtitle="Desktop browsers sync steps via REST or GPS activities"
        backTo={() => navigate('/vitals')}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--vs-text-muted)]">Today&apos;s Steps</span>
            <span className="text-xs font-bold text-[var(--vs-primary)]">{pct}% of {activeGoal.toLocaleString()}</span>
          </div>
          <p className="text-4xl font-extrabold">{currentSteps.toLocaleString()}</p>
          <div className="h-3 rounded-full bg-[var(--vs-surface-alt)] overflow-hidden">
            <div className="h-full bg-[var(--vs-primary)]" style={{ width: `${pct}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
              <p className="text-[var(--vs-text-muted)]">Distance Est.</p>
              <p className="font-bold text-sm mt-0.5">{(summaryQ.data?.distance_km ?? 0).toFixed(2)} km</p>
            </div>
            <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
              <p className="text-[var(--vs-text-muted)]">Calories Burned</p>
              <p className="font-bold text-sm mt-0.5">{summaryQ.data?.calories_kcal ?? 0} kcal</p>
            </div>
          </div>
        </SurfaceCard>

        <div className="space-y-4">
          <SurfaceCard>
            <h3 className="font-bold text-sm mb-3">Edit Daily Step Goal</h3>
            <form onSubmit={handleSaveGoal} className="flex gap-2">
              <input
                type="number"
                min={1000}
                max={50000}
                step={500}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold">
                Save Goal
              </button>
            </form>
          </SurfaceCard>

          <SurfaceCard>
            <h3 className="font-bold text-sm mb-3">Sync / Update Today&apos;s Step Count</h3>
            <form onSubmit={handleSyncSteps} className="flex gap-2">
              <input
                type="number"
                min={0}
                value={stepsInput}
                onChange={(e) => setStepsInput(e.target.value)}
                placeholder="e.g., 6500"
                className="flex-1 px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--vs-surface-alt)] border border-[var(--vs-border)] text-xs font-semibold hover:bg-[var(--vs-mint)]">
                Sync Steps
              </button>
            </form>
          </SurfaceCard>

          {statusMsg && <p className="text-xs font-semibold text-[var(--vs-primary)]">{statusMsg}</p>}
        </div>
      </div>
    </div>
  );
}
