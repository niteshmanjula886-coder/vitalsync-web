import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { nutritionApi } from '../../services/endpoints';
import { mergeWithDefaultCatalog, searchAndRankFoods } from '../../utils/ifctUsdaEngine';
import type { FoodCategory } from '../../types/api';
import { Modal, PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function FoodSearchPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const qc = useQueryClient();

  const mealCategory = params.get('meal') || 'BREAKFAST';
  const email = user?.email || '';

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | FoodCategory>('ALL');
  const [customOpen, setCustomOpen] = useState(false);

  const [cName, setCName] = useState('');
  const [cCat, setCCat] = useState<FoodCategory>('VEG');
  const [cAmount, setCAmount] = useState('100');
  const [cUnit, setCUnit] = useState('g');
  const [cCal, setCCal] = useState('150');
  const [cProt, setCProt] = useState('6');
  const [cCarb, setCCarb] = useState('20');
  const [cFat, setCFat] = useState('4');

  const foodsQ = useQuery({
    queryKey: ['nutrition-foods', email, query],
    queryFn: () => nutritionApi.getFoods(email, query || undefined).then((r) => r.data.foods),
    enabled: Boolean(email),
  });

  const mergedCatalog = useMemo(() => mergeWithDefaultCatalog(foodsQ.data ?? []), [foodsQ.data]);

  const ranked = useMemo(() => {
    const filtered =
      categoryFilter === 'ALL' ? mergedCatalog : mergedCatalog.filter((f) => f.category === categoryFilter);
    return searchAndRankFoods(query, filtered);
  }, [mergedCatalog, query, categoryFilter]);

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !cName.trim()) return;
    await nutritionApi.addCustomFood({
      email,
      name: cName.trim(),
      category: cCat,
      servingSizeAmount: Number(cAmount) || 100,
      servingUnit: cUnit || 'g',
      calories: Number(cCal) || 0,
      proteinGrams: Number(cProt) || 0,
      carbsGrams: Number(cCarb) || 0,
      fatGrams: Number(cFat) || 0,
    });
    setCName('');
    setCustomOpen(false);
    void qc.invalidateQueries({ queryKey: ['nutrition-foods'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search Foods (IFCT + USDA)"
        subtitle={`Supports portion queries like "2 idly", "150g chicken breast", "1.5 bowl dal" · Logging to ${mealCategory}`}
        backTo={() => navigate('/nutrition')}
        action={
          <button
            type="button"
            onClick={() => setCustomOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Custom Food
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)]">
          <Search className="w-4 h-4 text-[var(--vs-text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try '2 idly', 'chapathi', '150g paneer', 'chicken breast'..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {(['ALL', 'VEG', 'NON_VEG', 'EGG', 'VEGAN'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                categoryFilter === cat
                  ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                  : 'border-[var(--vs-border)] bg-[var(--vs-surface)]'
              }`}
            >
              {cat.replace('_', '-')}
            </button>
          ))}
        </div>
      </div>

      {ranked.length === 0 ? (
        <SurfaceCard>
          <p className="text-sm text-[var(--vs-text-muted)]">No foods matched &quot;{query}&quot;. Try another spelling or create a custom food.</p>
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ranked.map((match) => (
            <SurfaceCard
              key={match.foodItem.id}
              onClick={() =>
                navigate(
                  `/nutrition/foods/${encodeURIComponent(match.foodItem.id)}?meal=${mealCategory}&mult=${match.servingMultiplier}`,
                  { state: { foodItem: match.foodItem, multiplier: match.servingMultiplier } }
                )
              }
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sm">{match.foodItem.name}</h3>
                <StatusPill
                  label={match.source}
                  tone={match.source === 'IFCT' ? 'ifct' : match.source === 'USDA' ? 'usda' : 'purple'}
                />
              </div>
              <p className="text-xs text-[var(--vs-primary)] font-semibold mt-2">
                {match.portionSummary} · {match.calories} kcal · {match.proteinGrams}g P
              </p>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">
                Carbs {match.carbsGrams}g · Fat {match.fatGrams}g · {match.foodItem.category}
              </p>
            </SurfaceCard>
          ))}
        </div>
      )}

      <Modal open={customOpen} title="Create Custom Food" onClose={() => setCustomOpen(false)}>
        <form onSubmit={handleCreateCustom} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Food Name</label>
            <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" required />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Category</label>
              <select value={cCat} onChange={(e) => setCCat(e.target.value as FoodCategory)} className="w-full px-2.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs">
                <option value="VEG">VEG</option>
                <option value="NON_VEG">NON_VEG</option>
                <option value="EGG">EGG</option>
                <option value="VEGAN">VEGAN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Serving Amt</label>
              <input type="number" value={cAmount} onChange={(e) => setCAmount(e.target.value)} className="w-full px-2.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Unit</label>
              <input type="text" value={cUnit} onChange={(e) => setCUnit(e.target.value)} className="w-full px-2.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--vs-text-muted)] mb-1">Calories</label>
              <input type="number" value={cCal} onChange={(e) => setCCal(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--vs-text-muted)] mb-1">Protein (g)</label>
              <input type="number" step="0.1" value={cProt} onChange={(e) => setCProt(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--vs-text-muted)] mb-1">Carbs (g)</label>
              <input type="number" step="0.1" value={cCarb} onChange={(e) => setCCarb(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--vs-text-muted)] mb-1">Fat (g)</label>
              <input type="number" step="0.1" value={cFat} onChange={(e) => setCFat(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs" />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Save Custom Food
          </button>
        </form>
      </Modal>
    </div>
  );
}
