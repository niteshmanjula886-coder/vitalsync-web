import { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { nutritionApi } from '../../services/endpoints';
import { getTodayDateStr } from '../../services/apiClient';
import { defaultCatalogFoodItems, inferFoodSource } from '../../utils/ifctUsdaEngine';
import type { FoodItem, MealCategory } from '../../types/api';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function FoodDetailsPage() {
  const { id: foodId = '' } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();

  const locState = location.state as { foodItem?: FoodItem; multiplier?: number } | null;
  const food =
    locState?.foodItem ||
    defaultCatalogFoodItems().find((f) => f.id === decodeURIComponent(foodId)) ||
    defaultCatalogFoodItems()[0];

  const initialMult = Number(params.get('mult')) || locState?.multiplier || 1;
  const [multiplier, setMultiplier] = useState(
    Number.isFinite(initialMult) && initialMult > 0 ? Math.min(20, Math.max(0.25, initialMult)) : 1
  );
  const [mealCat, setMealCat] = useState<MealCategory>((params.get('meal') as MealCategory) || 'BREAKFAST');
  const [saving, setSaving] = useState(false);

  const src = inferFoodSource(food.name, food.isCustom, food.source);
  const safeMult = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
  const cal = Math.round(food.calories * safeMult);
  const prot = Math.round(food.proteinGrams * safeMult * 10) / 10;
  const carbs = Math.round(food.carbsGrams * safeMult * 10) / 10;
  const fat = Math.round(food.fatGrams * safeMult * 10) / 10;

  const handleLog = async () => {
    if (!user?.email) return;
    setSaving(true);
    try {
      await nutritionApi.logMeal({
        email: user.email,
        foodId: food.id,
        category: mealCat,
        quantity: safeMult,
        calculatedCalories: cal,
        calculatedProtein: prot,
        calculatedCarbs: carbs,
        calculatedFat: fat,
        dateString: getTodayDateStr(),
      });
      void qc.invalidateQueries({ queryKey: ['nutrition-meals'] });
      navigate('/nutrition');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title={food.name}
        subtitle={`Base serving: ${food.servingUnit}`}
        backTo={() => navigate(-1)}
        action={<StatusPill label={src} tone={src === 'IFCT' ? 'ifct' : src === 'USDA' ? 'usda' : 'purple'} />}
      />

      <SurfaceCard className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Calories</p>
            <p className="text-xl font-extrabold mt-1">{cal}</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Protein</p>
            <p className="text-xl font-extrabold mt-1 text-emerald-500">{prot}g</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Carbs</p>
            <p className="text-xl font-extrabold mt-1 text-amber-500">{carbs}g</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Fat</p>
            <p className="text-xl font-extrabold mt-1 text-sky-500">{fat}g</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Serving Multiplier</label>
            <input
              type="number"
              step="0.25"
              min={0.25}
              max={20}
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value) || 1)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Meal Category</label>
            <select
              value={mealCat}
              onChange={(e) => setMealCat(e.target.value as MealCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm font-semibold"
            >
              <option value="BREAKFAST">Breakfast</option>
              <option value="LUNCH">Lunch</option>
              <option value="DINNER">Dinner</option>
              <option value="SNACKS">Snacks</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleLog}
          className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white text-sm font-semibold flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" /> {saving ? 'Logging...' : `Add to ${mealCat}`}
        </button>
      </SurfaceCard>
    </div>
  );
}
