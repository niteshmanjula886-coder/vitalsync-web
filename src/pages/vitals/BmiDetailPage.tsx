import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { profileApi, vitalsApi } from '../../services/endpoints';
import { calculateBmi } from '../../utils/healthEvaluators';
import { extractApiError } from '../../services/apiClient';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function BmiDetailPage() {
  const { user, refreshUserBundle } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const bmiQ = useQuery({
    queryKey: ['bmi-detail', user?.id],
    queryFn: () => vitalsApi.getBmi(id).then((r) => r.data.bmi),
    enabled: Boolean(user?.email),
  });

  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const b = bmiQ.data;
    if (b) {
      if (b.height_cm) setHeightCm(String(b.height_cm));
      if (b.weight_kg) setWeightKg(String(b.weight_kg));
    } else if (user) {
      if (user.height) setHeightCm(String(user.height));
      if (user.weight) setWeightKg(String(user.weight));
    }
  }, [bmiQ.data, user]);

  const calc = calculateBmi(Number(heightCm), Number(weightKg));

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setSaving(true);
    setMsg(null);
    try {
      await profileApi.updateProfile({
        user_id: user.id,
        email: user.email,
        height: Number(heightCm),
        weight: Number(weightKg),
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['bmi-detail'] }),
        qc.invalidateQueries({ queryKey: ['vitals-summary'] }),
        refreshUserBundle(),
      ]);
      setMsg('Body metrics updated and BMI recalculated.');
    } catch (err) {
      setMsg(extractApiError(err, 'Could not update metrics'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="BMI & Body Metrics"
        subtitle="Track Body Mass Index and update height & weight baseline"
        backTo={() => navigate('/vitals')}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--vs-text-muted)]">Calculated BMI</span>
            <StatusPill
              label={calc.category}
              tone={calc.category === 'Normal Weight' ? 'optimal' : calc.bmi > 0 ? 'warning' : 'neutral'}
            />
          </div>
          <p className="text-5xl font-extrabold text-[var(--vs-primary)]">{calc.bmi > 0 ? calc.bmi.toFixed(1) : '--'}</p>
          {calc.bmi > 0 && (
            <>
              <div className="h-3 rounded-full bg-gradient-to-r from-sky-400 via-emerald-500 via-60% to-rose-500 relative overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-white border border-black rounded-full"
                  style={{ left: `${Math.min(96, Math.max(4, ((calc.bmi - 14) / 26) * 100))}%` }}
                />
              </div>
              <p className="text-xs text-[var(--vs-text-muted)]">
                Healthy weight range for {heightCm} cm: <strong>{calc.healthyMinKg} kg – {calc.healthyMaxKg} kg</strong>
              </p>
            </>
          )}
        </SurfaceCard>

        <SurfaceCard>
          <h3 className="font-bold text-base mb-4">Update Metrics</h3>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Height (cm)</label>
              <input
                type="number"
                step="0.1"
                min={80}
                max={260}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min={20}
                max={350}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
            {msg && <p className="text-xs font-medium text-[var(--vs-primary)]">{msg}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save & Recalculate BMI'}
            </button>
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
