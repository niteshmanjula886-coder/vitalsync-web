import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { nutritionApi } from '../../services/endpoints';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

export function NutritionGoalsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const email = user?.email || '';

  const goalQ = useQuery({
    queryKey: ['nutrition-goals', email],
    queryFn: () => nutritionApi.getGoals(email).then((r) => r.data.nutrition_goal),
    enabled: Boolean(email),
  });

  const [age, setAge] = useState('28');
  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('172');
  const [activityLevel, setActivityLevel] = useState('Moderately Active');
  const [fitnessGoal, setFitnessGoal] = useState('MUSCLE_GAIN');
  const [dietaryPreference, setDietaryPreference] = useState('NON_VEGETARIAN');
  const [cal, setCal] = useState('2200');
  const [prot, setProt] = useState('130');
  const [carbs, setCarbs] = useState('250');
  const [fat, setFat] = useState('65');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const g = goalQ.data;
    if (!g) return;
    setAge(String(g.age));
    setWeightKg(String(g.weightKg));
    setHeightCm(String(g.heightCm));
    setActivityLevel(g.activityLevel);
    setFitnessGoal(g.fitnessGoal);
    setDietaryPreference(g.dietaryPreference);
    setCal(String(g.dailyCalorieTarget));
    setProt(String(g.dailyProteinTarget));
    setCarbs(String(g.dailyCarbsTarget));
    setFat(String(g.dailyFatTarget));
  }, [goalQ.data]);

  const autoCalculate = () => {
    const w = Number(weightKg) || 70;
    const h = Number(heightCm) || 170;
    const a = Number(age) || 28;
    const bmr = 10 * w + 6.25 * h - 5 * a + 5;
    const mult =
      activityLevel === 'Sedentary'
        ? 1.2
        : activityLevel === 'Lightly Active'
          ? 1.375
          : activityLevel === 'Very Active'
            ? 1.725
            : 1.55;
    let tdee = Math.round(bmr * mult);
    if (fitnessGoal === 'WEIGHT_LOSS') tdee = Math.max(1400, tdee - 350);
    else if (fitnessGoal === 'MUSCLE_GAIN') tdee += 250;
    const p = Math.round(w * 1.8);
    const f = Math.round((tdee * 0.25) / 9);
    const c = Math.max(50, Math.round((tdee - p * 4 - f * 9) / 4));
    setCal(String(tdee));
    setProt(String(p));
    setCarbs(String(c));
    setFat(String(f));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    await nutritionApi.saveGoals({
      email,
      age: Number(age) || 28,
      weightKg: Number(weightKg) || 70,
      heightCm: Number(heightCm) || 172,
      activityLevel,
      fitnessGoal,
      dietaryPreference,
      dailyCalorieTarget: Number(cal) || 2200,
      dailyProteinTarget: Number(prot) || 130,
      dailyCarbsTarget: Number(carbs) || 250,
      dailyFatTarget: Number(fat) || 65,
    });
    setSavedMsg('Nutrition macro targets saved to MySQL.');
    void qc.invalidateQueries({ queryKey: ['nutrition-meals'] });
    void qc.invalidateQueries({ queryKey: ['nutrition-goals'] });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Nutrition Targets & Macro Calculator"
        subtitle="Personalize daily calorie, protein, carb, and fat goals"
        backTo={() => navigate('/nutrition')}
      />
      <SurfaceCard>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Age</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Weight (kg)</label>
              <input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Height (cm)</label>
              <input type="number" step="0.1" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Fitness Goal</label>
              <select value={fitnessGoal} onChange={(e) => setFitnessGoal(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm">
                <option value="WEIGHT_LOSS">Weight Loss</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="MUSCLE_GAIN">Muscle Gain</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Dietary Preference</label>
              <select value={dietaryPreference} onChange={(e) => setDietaryPreference(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm">
                <option value="VEGETARIAN">Vegetarian</option>
                <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                <option value="EGGETARIAN">Eggetarian</option>
                <option value="VEGAN">Vegan</option>
              </select>
            </div>
          </div>

          <button type="button" onClick={autoCalculate} className="px-4 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold hover:bg-[var(--vs-surface-alt)]">
            Auto-Calculate Recommended Macros
          </button>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Calories</label>
              <input type="number" value={cal} onChange={(e) => setCal(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Protein (g)</label>
              <input type="number" value={prot} onChange={(e) => setProt(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Carbs (g)</label>
              <input type="number" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Fat (g)</label>
              <input type="number" value={fat} onChange={(e) => setFat(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" />
            </div>
          </div>

          {savedMsg && <p className="text-xs font-semibold text-[var(--vs-primary)]">{savedMsg}</p>}
          <button type="submit" className="w-full py-3 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Save Macro Goals
          </button>
        </form>
      </SurfaceCard>
    </div>
  );
}
