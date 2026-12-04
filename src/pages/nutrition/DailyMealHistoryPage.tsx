import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { nutritionApi } from '../../services/endpoints';
import { getTodayDateStr } from '../../services/apiClient';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function DailyMealHistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [date, setDate] = useState(getTodayDateStr());
  const email = user?.email || '';

  const mealsQ = useQuery({
    queryKey: ['nutrition-meals-history', email, date],
    queryFn: () => nutritionApi.getMeals(email, date).then((r) => r.data.meals),
    enabled: Boolean(email),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Meal History"
        subtitle="Inspect or delete meal logs for any date"
        backTo={() => navigate('/nutrition')}
        action={
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] text-xs font-semibold"
          />
        }
      />

      <SurfaceCard>
        {(mealsQ.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No meals logged on {date}.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {mealsQ.data!.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{m.foodItem?.name || 'Meal Item'}</span>
                    <StatusPill label={m.category} />
                  </div>
                  <p className="text-xs text-[var(--vs-text-muted)] mt-1">
                    {m.quantity}x · {m.calculatedCalories} kcal · P {m.calculatedProtein}g · C {m.calculatedCarbs}g · F {m.calculatedFat}g
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await nutritionApi.deleteMeal(email, m.id);
                    void qc.invalidateQueries({ queryKey: ['nutrition-meals-history'] });
                    void qc.invalidateQueries({ queryKey: ['nutrition-meals'] });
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
  );
}
