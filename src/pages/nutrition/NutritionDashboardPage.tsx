import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Plus, Settings, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { nutritionApi } from '../../services/endpoints';
import { getTodayDateStr } from '../../services/apiClient';
import type { MealCategory } from '../../types/api';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

const MEAL_BUCKETS: Array<{ key: MealCategory; label: string }> = [
  { key: 'BREAKFAST', label: 'Breakfast' },
  { key: 'LUNCH', label: 'Lunch' },
  { key: 'DINNER', label: 'Dinner' },
  { key: 'SNACKS', label: 'Snacks' },
];

export function NutritionDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [date] = useState(getTodayDateStr());
  const email = user?.email || '';

  const mealsQ = useQuery({
    queryKey: ['nutrition-meals', email, date],
    queryFn: () => nutritionApi.getMeals(email, date).then((r) => r.data),
    enabled: Boolean(email),
  });

  const totals = mealsQ.data?.totals;
  const meals = mealsQ.data?.meals ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nutrition Tracker (IFCT + USDA)"
        subtitle={`Daily intake breakdown for ${date}`}
        backTo={() => navigate('/gym')}
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/nutrition/history')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold"
            >
              <Calendar className="w-3.5 h-3.5" /> History
            </button>
            <button
              type="button"
              onClick={() => navigate('/nutrition/goals')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold"
            >
              <Settings className="w-3.5 h-3.5" /> Macro Goals
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Calories</p>
          <p className="text-2xl font-extrabold mt-1">
            {totals?.calories ?? 0} <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {totals?.calorie_goal ?? 2200}</span>
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Protein</p>
          <p className="text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
            {totals?.protein ?? 0}g <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {totals?.protein_goal ?? 130}g</span>
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Carbs</p>
          <p className="text-2xl font-extrabold mt-1 text-amber-500">
            {totals?.carbs ?? 0}g <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {totals?.carbs_goal ?? 250}g</span>
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Fat</p>
          <p className="text-2xl font-extrabold mt-1 text-sky-500">
            {totals?.fat ?? 0}g <span className="text-xs font-normal text-[var(--vs-text-muted)]">/ {totals?.fat_goal ?? 65}g</span>
          </p>
        </SurfaceCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MEAL_BUCKETS.map((bucket) => {
          const items = meals.filter((m) => m.category === bucket.key);
          const bucketKcal = items.reduce((s, m) => s + m.calculatedCalories, 0);
          return (
            <SurfaceCard key={bucket.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base">{bucket.label}</h3>
                  <p className="text-xs text-[var(--vs-text-muted)]">{bucketKcal} kcal</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/nutrition/search?meal=${bucket.key}`)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Food
                </button>
              </div>
              {items.length === 0 ? (
                <p className="text-xs text-[var(--vs-text-muted)]">Nothing logged under {bucket.label} yet.</p>
              ) : (
                <div className="divide-y divide-[var(--vs-border)]">
                  {items.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-sm truncate">{item.foodItem?.name || 'Meal Item'}</span>
                          {item.foodItem?.source && (
                            <StatusPill
                              label={item.foodItem.source}
                              tone={item.foodItem.source === 'IFCT' ? 'ifct' : 'usda'}
                            />
                          )}
                        </div>
                        <p className="text-[var(--vs-text-muted)]">
                          {item.quantity}x · {item.calculatedCalories} kcal · P {item.calculatedProtein}g · C {item.calculatedCarbs}g · F {item.calculatedFat}g
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await nutritionApi.deleteMeal(email, item.id);
                          void qc.invalidateQueries({ queryKey: ['nutrition-meals'] });
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}
