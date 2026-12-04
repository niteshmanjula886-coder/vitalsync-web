import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Droplets, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sleepHydrationApi } from '../../services/endpoints';
import { getTodayDateStr } from '../../services/apiClient';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

export function HydrationDetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const hydQ = useQuery({
    queryKey: ['hydration-detail', user?.email, getTodayDateStr()],
    queryFn: () => sleepHydrationApi.getHydration(id, getTodayDateStr()).then((r) => r.data.hydration),
    enabled: Boolean(user?.email),
  });

  const [customMl, setCustomMl] = useState('350');
  const [goalMl, setGoalMl] = useState('');
  const [busy, setBusy] = useState(false);

  const h = hydQ.data;
  const targetMl = h?.target_ml ?? 2000;
  const consumedMl = h?.consumed_ml ?? 0;
  const pct = h?.progress_percent ?? 0;

  const logAmount = async (amount: number) => {
    if (!user?.email || amount <= 0) return;
    setBusy(true);
    await sleepHydrationApi.logWater({ email: user.email, amount_ml: amount, date_string: getTodayDateStr() });
    setBusy(false);
    void qc.invalidateQueries({ queryKey: ['hydration-detail'] });
    void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    const t = Math.max(500, Math.min(8000, Number(goalMl) || targetMl));
    await sleepHydrationApi.updateHydrationSettings({
      email: user.email,
      target_ml: t,
      reminders_enabled: h?.reminders_enabled ?? true,
    });
    setGoalMl('');
    void qc.invalidateQueries({ queryKey: ['hydration-detail'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hydration Tracker"
        subtitle="Daily fluid intake, goal management, and 7-day consistency"
        backTo={() => navigate('/vitals')}
        action={
          consumedMl > 0 && (
            <button
              type="button"
              onClick={async () => {
                if (!user?.email) return;
                await sleepHydrationApi.resetHydrationDate(user.email, getTodayDateStr());
                void qc.invalidateQueries({ queryKey: ['hydration-detail'] });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Today
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SurfaceCard className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--vs-text-muted)]">Today&apos;s Intake</span>
            <Droplets className="w-5 h-5 text-sky-500" />
          </div>
          <p className="text-4xl font-extrabold text-sky-600 dark:text-sky-400">
            {consumedMl} <span className="text-lg font-semibold text-[var(--vs-text-muted)]">/ {targetMl} ml</span>
          </p>
          <div className="h-3 rounded-full bg-[var(--vs-surface-alt)] overflow-hidden">
            <div className="h-full bg-sky-500 transition-all" style={{ width: `${Math.min(100, pct)}%` }} />
          </div>
          <p className="text-xs text-[var(--vs-text-muted)]">
            {h?.glass_equivalent?.toFixed(1) ?? (consumedMl / 250).toFixed(1)} glasses · {pct}% achieved
          </p>

          <div className="grid grid-cols-3 gap-2 pt-2">
            {[250, 500, 750].map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={busy}
                onClick={() => logAmount(amt)}
                className="py-2.5 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 font-bold text-xs hover:bg-sky-500/25"
              >
                + {amt}ml
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void logAmount(Number(customMl));
            }}
            className="flex gap-2 pt-2"
          >
            <input
              type="number"
              min={50}
              max={2000}
              value={customMl}
              onChange={(e) => setCustomMl(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
            />
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold">
              <Plus className="w-3.5 h-3.5" /> Add ml
            </button>
          </form>

          <form onSubmit={handleSaveGoal} className="pt-3 border-t border-[var(--vs-border)] flex gap-2">
            <input
              type="number"
              min={500}
              max={8000}
              step={100}
              value={goalMl}
              onChange={(e) => setGoalMl(e.target.value)}
              placeholder={`Daily target (current ${targetMl} ml)`}
              className="flex-1 px-3 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs"
            />
            <button type="submit" className="px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold">
              Set Goal
            </button>
          </form>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-7 flex flex-col justify-between">
          <h3 className="font-bold text-base mb-4">7-Day Hydration Trend</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={h?.weekly_history ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} />
                <Tooltip />
                <Bar dataKey="consumed_ml" radius={[8, 8, 2, 2]}>
                  {(h?.weekly_history ?? []).map((entry, idx) => (
                    <Cell key={idx} fill={entry.is_today ? '#0284c7' : '#38bdf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-3">Today&apos;s Intake Logs</h3>
        {(h?.logs?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No water logs yet today.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {h!.logs.map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between text-sm">
                <span>
                  <strong>{l.amount_ml} ml</strong> <span className="text-xs text-[var(--vs-text-muted)] ml-2">{l.time_formatted}</span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    if (!user?.email) return;
                    await sleepHydrationApi.deleteHydrationLog(user.email, l.id);
                    void qc.invalidateQueries({ queryKey: ['hydration-detail'] });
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
    </div>
  );
}
