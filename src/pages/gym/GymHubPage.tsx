import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, BookOpen, Dumbbell, Flame, History, Play, Plus, Trash2, Utensils } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { gymApi } from '../../services/endpoints';
import { getTodayDateStr } from '../../services/apiClient';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';
import { WeeklyMealTrendChart } from '../../components/charts/WeeklyMealTrendChart';

type GymTab = 'workouts' | 'nutrition' | 'analytics';

export function GymHubPage() {
  const { user, healthGoals } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<GymTab>('workouts');
  const [selectedDate, setSelectedDate] = useState(getTodayDateStr());

  const [mealType, setMealType] = useState('Lunch');
  const [foodDesc, setFoodDesc] = useState('');
  const [loggingMeal, setLoggingMeal] = useState(false);

  const id = { user_id: user?.id, email: user?.email || '' };
  const targetCals = healthGoals?.target_calories ?? 2200;

  const workoutsQ = useQuery({
    queryKey: ['gym-workouts', user?.id, selectedDate],
    queryFn: () => gymApi.getGymWorkouts({ ...id, date: selectedDate }).then((r) => r.data.workout_sessions),
    enabled: Boolean(user?.email),
  });

  const nutritionQ = useQuery({
    queryKey: ['gym-nutrition', user?.id, selectedDate, targetCals],
    queryFn: () =>
      gymApi
        .getGymNutrition({
          ...id,
          date: selectedDate,
          target_calories: targetCals,
        })
        .then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const trendQ = useQuery({
    queryKey: ['gym-nutrition-trend', user?.id, selectedDate, targetCals],
    queryFn: () =>
      gymApi
        .getWeeklyNutritionTrend({
          ...id,
          date: selectedDate,
          target_calories: targetCals,
        })
        .then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const analyticsQ = useQuery({
    queryKey: ['gym-analytics', user?.id, selectedDate],
    queryFn: () => gymApi.getGymAnalytics({ ...id, date: selectedDate }).then((r) => r.data.data),
    enabled: Boolean(user?.email),
  });

  const handleLogQuickMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodDesc.trim() || !user?.email) return;
    setLoggingMeal(true);
    try {
      await gymApi.analyzeAndLogNutrition({
        ...id,
        meal_type: mealType,
        food_description: foodDesc.trim(),
      });
      setFoodDesc('');
      void qc.invalidateQueries({ queryKey: ['gym-nutrition'] });
      void qc.invalidateQueries({ queryKey: ['gym-nutrition-trend'] });
      void qc.invalidateQueries({ queryKey: ['gym-analytics'] });
    } finally {
      setLoggingMeal(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gym Mode & Nutrition"
        subtitle="Track strength splits, IFCT + USDA meal macros, and weekly net energy analytics"
        action={
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] text-xs font-semibold"
            />
            <button
              type="button"
              onClick={() => navigate('/gym/splits')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
            >
              <Play className="w-3.5 h-3.5" /> Start Workout
            </button>
          </div>
        }
      />

      {/* 3-Tab Pill Switcher */}
      <div className="inline-flex p-1 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)]">
        {(
          [
            { key: 'workouts', label: 'Workouts', icon: Dumbbell },
            { key: 'nutrition', label: 'Nutrition', icon: Utensils },
            { key: 'analytics', label: 'Analytics', icon: BarChart3 },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                active ? 'bg-[var(--vs-primary)] text-white' : 'text-[var(--vs-text-muted)] hover:text-[var(--vs-text)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'workouts' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SurfaceCard onClick={() => navigate('/gym/splits')}>
              <Dumbbell className="w-5 h-5 text-[var(--vs-primary)]" />
              <p className="font-bold text-sm mt-3">Choose Split & Start</p>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">Push, Pull, Legs, Upper, Cardio or Custom</p>
            </SurfaceCard>
            <SurfaceCard onClick={() => navigate('/gym/exercises')}>
              <BookOpen className="w-5 h-5 text-sky-500" />
              <p className="font-bold text-sm mt-3">Exercise Library</p>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">Browse curated movements & create custom exercises</p>
            </SurfaceCard>
            <SurfaceCard onClick={() => navigate('/gym/history')}>
              <History className="w-5 h-5 text-purple-500" />
              <p className="font-bold text-sm mt-3">Workout History</p>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">Inspect past volume, delete, or reuse templates</p>
            </SurfaceCard>
            <SurfaceCard onClick={() => navigate('/gym/progress')}>
              <Flame className="w-5 h-5 text-amber-500" />
              <p className="font-bold text-sm mt-3">Fitness Progress</p>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">Weekly streak, favorite split & lifetime volume</p>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">Workouts on {selectedDate}</h3>
              <span className="text-xs text-[var(--vs-text-muted)]">{workoutsQ.data?.length ?? 0} sessions</span>
            </div>
            {(workoutsQ.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-[var(--vs-text-muted)]">No gym workouts logged for this date.</p>
            ) : (
              <div className="divide-y divide-[var(--vs-border)]">
                {workoutsQ.data!.map((w) => (
                  <div key={w.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm">{w.name}</p>
                      <p className="text-xs text-[var(--vs-text-muted)]">
                        {w.split} · {w.durationMinutes}m · {Math.round(w.totalVolumeKg)} kg volume · {w.estimatedCaloriesBurned} kcal
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await gymApi.deleteGymWorkout({ ...id, id: Number(w.id) });
                        void qc.invalidateQueries({ queryKey: ['gym-workouts'] });
                        void qc.invalidateQueries({ queryKey: ['gym-analytics'] });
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
      )}

      {tab === 'nutrition' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Calories</p>
              <p className="text-xl font-extrabold mt-1">
                {nutritionQ.data?.total_calories ?? 0}{' '}
                <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {nutritionQ.data?.target_calories ?? targetCals}</span>
              </p>
            </SurfaceCard>
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Protein</p>
              <p className="text-xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
                {nutritionQ.data?.total_protein ?? 0}g{' '}
                <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {nutritionQ.data?.target_protein ?? 140}g</span>
              </p>
            </SurfaceCard>
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Carbs</p>
              <p className="text-xl font-extrabold mt-1 text-amber-500">
                {nutritionQ.data?.total_carbs ?? 0}g{' '}
                <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {nutritionQ.data?.target_carbs ?? 240}g</span>
              </p>
            </SurfaceCard>
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Fats</p>
              <p className="text-xl font-extrabold mt-1 text-sky-500">
                {nutritionQ.data?.total_fats ?? 0}g{' '}
                <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {nutritionQ.data?.target_fats ?? 65}g</span>
              </p>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-bold text-base">IFCT + USDA Smart Meal Logger</h3>
                <p className="text-xs text-[var(--vs-text-muted)]">
                  Enter items naturally (e.g., &quot;2 idly, 150g chicken breast, 1 bowl dal&quot;) for instant IFCT-first + USDA scaling
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/nutrition')}
                className="text-xs font-semibold text-[var(--vs-primary)] hover:underline"
              >
                Open Full Nutrition Hub
              </button>
            </div>
            <form onSubmit={handleLogQuickMeal} className="flex flex-col sm:flex-row gap-2">
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm font-medium"
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snack">Snack</option>
              </select>
              <input
                type="text"
                value={foodDesc}
                onChange={(e) => setFoodDesc(e.target.value)}
                placeholder="e.g., 2 idly with sambar, 150g paneer"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
              <button
                type="submit"
                disabled={loggingMeal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold disabled:opacity-60"
              >
                <Plus className="w-4 h-4" /> {loggingMeal ? 'Analyzing...' : 'Log Meal'}
              </button>
            </form>
          </SurfaceCard>

          <WeeklyMealTrendChart trend={trendQ.data} />

          <SurfaceCard>
            <h3 className="font-bold text-base mb-3">Logged Gym Nutrition Items</h3>
            {(nutritionQ.data?.meals?.length ?? 0) === 0 ? (
              <p className="text-sm text-[var(--vs-text-muted)]">No gym meal entries logged for {selectedDate}.</p>
            ) : (
              <div className="divide-y divide-[var(--vs-border)]">
                {nutritionQ.data!.meals.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm">{m.food_description}</span>
                        <StatusPill label={m.meal_type} />
                        {m.source && (
                          <StatusPill
                            label={m.source}
                            tone={m.source.includes('IFCT') ? 'ifct' : 'usda'}
                          />
                        )}
                      </div>
                      <p className="text-xs text-[var(--vs-text-muted)] mt-1">
                        {m.calories} kcal · P {m.protein_g}g · C {m.carbs_g}g · F {m.fats_g}g
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await gymApi.deleteGymNutrition({ ...id, id: m.id });
                        void qc.invalidateQueries({ queryKey: ['gym-nutrition'] });
                        void qc.invalidateQueries({ queryKey: ['gym-nutrition-trend'] });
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
      )}

      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Daily Volume</p>
              <p className="text-2xl font-extrabold mt-1">{Math.round(analyticsQ.data?.daily_volume_kg ?? 0)} kg</p>
            </SurfaceCard>
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Calories Burned</p>
              <p className="text-2xl font-extrabold mt-1 text-emerald-500">{analyticsQ.data?.daily_calories_burned ?? 0} kcal</p>
            </SurfaceCard>
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Calories Intake</p>
              <p className="text-2xl font-extrabold mt-1 text-amber-500">{analyticsQ.data?.daily_calories_in ?? 0} kcal</p>
            </SurfaceCard>
            <SurfaceCard>
              <p className="text-xs text-[var(--vs-text-muted)]">Net Energy Balance</p>
              <p className="text-2xl font-extrabold mt-1">{analyticsQ.data?.daily_net_energy ?? 0} kcal</p>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <h3 className="font-bold text-base mb-3">Last 7 Days Gym & Energy Comparison</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {(analyticsQ.data?.last_7_days_comparison ?? []).map((d) => (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => setSelectedDate(d.date)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    d.date === selectedDate
                      ? 'border-[var(--vs-primary)] bg-[var(--vs-mint)]/40'
                      : 'border-[var(--vs-border)] bg-[var(--vs-surface-alt)]'
                  }`}
                >
                  <p className="text-xs font-bold">{d.day_label} · {d.date_formatted}</p>
                  <p className="text-[11px] text-[var(--vs-text-muted)] mt-1 truncate">{d.splits_trained}</p>
                  <p className="text-xs font-semibold mt-1">{Math.round(d.volume_kg)} kg</p>
                  <p className="text-[11px] text-[var(--vs-primary)]">{d.calories_in} in / {d.calories_burned} out</p>
                </button>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
