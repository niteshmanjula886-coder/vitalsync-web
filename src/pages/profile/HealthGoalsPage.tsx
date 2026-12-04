import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

const GOAL_OPTIONS = ['Improve Fitness', 'Weight Loss', 'Build Muscle', 'Better Sleep', 'Manage Stress'];

export function HealthGoalsPage() {
  const { user, healthGoals, refreshUserBundle } = useAuth();
  const navigate = useNavigate();

  const [primaryGoal, setPrimaryGoal] = useState(healthGoals?.primary_goal || 'Improve Fitness');
  const [targetSteps, setTargetSteps] = useState(String(healthGoals?.target_steps ?? 10000));
  const [targetSleep, setTargetSleep] = useState(String(healthGoals?.target_sleep_hours ?? 8));
  const [targetWater, setTargetWater] = useState(String(healthGoals?.target_water_ml ?? 2500));
  const [targetCalories, setTargetCalories] = useState(String(healthGoals?.target_calories ?? 2200));
  const [targetWeight, setTargetWeight] = useState(healthGoals?.target_weight_kg ? String(healthGoals.target_weight_kg) : '');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!healthGoals) return;
    setPrimaryGoal(healthGoals.primary_goal);
    setTargetSteps(String(healthGoals.target_steps));
    setTargetSleep(String(healthGoals.target_sleep_hours));
    setTargetWater(String(healthGoals.target_water_ml));
    setTargetCalories(String(healthGoals.target_calories));
    if (healthGoals.target_weight_kg) setTargetWeight(String(healthGoals.target_weight_kg));
  }, [healthGoals]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    await profileApi.saveHealthGoals({
      user_id: user.id,
      email: user.email,
      primary_goal: primaryGoal,
      goal_title: primaryGoal,
      step_goal: Number(targetSteps) || 10000,
      target_steps: Number(targetSteps) || 10000,
      target_sleep_hours: Number(targetSleep) || 8,
      target_water_ml: Number(targetWater) || 2500,
      target_calories: Number(targetCalories) || 2200,
      target_weight_kg: targetWeight ? Number(targetWeight) : null,
    });
    await refreshUserBundle();
    setMsg('Health goals synced to backend.');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Health Goals" subtitle="Configure daily steps, sleep, water, calories, and focus goal" backTo={() => navigate('/profile')} />
      <SurfaceCard>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">Primary Goal</label>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setPrimaryGoal(g)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                    primaryGoal === g
                      ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                      : 'border-[var(--vs-border)] bg-[var(--vs-bg)]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Daily Step Goal</label>
              <input type="number" value={targetSteps} onChange={(e) => setTargetSteps(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Sleep Target (hours)</label>
              <input type="number" step="0.5" value={targetSleep} onChange={(e) => setTargetSleep(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Daily Water Target (ml)</label>
              <input type="number" step="100" value={targetWater} onChange={(e) => setTargetWater(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Daily Calorie Target</label>
              <input type="number" step="50" value={targetCalories} onChange={(e) => setTargetCalories(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Target Weight (kg, optional)</label>
              <input type="number" step="0.1" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
          </div>

          {msg && <p className="text-xs font-semibold text-[var(--vs-primary)]">{msg}</p>}
          <button type="submit" className="w-full py-3 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Save Health Goals
          </button>
        </form>
      </SurfaceCard>
    </div>
  );
}
