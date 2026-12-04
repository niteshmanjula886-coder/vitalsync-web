import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { WeeklyNutritionTrendResponse } from '../../types/api';

type MetricChip = 'Calories' | 'Protein' | 'Carbs' | 'Fats' | 'Overall';

const CHIPS: MetricChip[] = ['Calories', 'Protein', 'Carbs', 'Fats', 'Overall'];

export function WeeklyMealTrendChart({ trend }: { trend: WeeklyNutritionTrendResponse | undefined }) {
  const [chip, setChip] = useState<MetricChip>('Calories');

  const days = trend?.days ?? [];
  const summary = trend?.summary;

  const targetVal =
    chip === 'Calories'
      ? summary?.target_calories ?? 2200
      : chip === 'Protein'
        ? summary?.target_protein_g ?? 140
        : chip === 'Carbs'
          ? summary?.target_carbs_g ?? 240
          : chip === 'Fats'
            ? summary?.target_fats_g ?? 65
            : 100;

  const chartData = days.map((d) => {
    let val = d.calories;
    if (chip === 'Protein') val = d.protein_g;
    else if (chip === 'Carbs') val = d.carbs_g;
    else if (chip === 'Fats') val = d.fats_g;
    else if (chip === 'Overall') {
      const calPct = d.target_calories > 0 ? Math.min(130, (d.calories / d.target_calories) * 100) : 0;
      const pPct = d.target_protein_g > 0 ? Math.min(130, (d.protein_g / d.target_protein_g) * 100) : 0;
      val = Math.round((calPct + pPct) / 2);
    }
    return {
      ...d,
      value: val,
      axisLabel: `${d.day_short}\n${d.date_num}`,
    };
  });

  const maxObserved = Math.max(targetVal * 1.25, ...chartData.map((d) => d.value), 10);

  return (
    <div className="rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--vs-text)]">Weekly Meal Trends</h3>
          <p className="text-xs text-[var(--vs-text-muted)]">
            {summary?.days_logged ?? 0}/7 days logged · Adherence {summary?.adherence_percentage ?? 0}%
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CHIPS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setChip(c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                chip === c
                  ? 'bg-[var(--vs-primary)] text-white'
                  : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)] hover:text-[var(--vs-text)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-[var(--vs-text-muted)]">
            No weekly nutrition logs yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 14, right: 12, left: -12, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
              <XAxis
                dataKey="day_short"
                tickLine={false}
                axisLine={false}
                height={42}
                tick={({ x, y, payload, index }) => {
                  const row = chartData[index];
                  const active = row?.is_today;
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={12}
                        textAnchor="middle"
                        fill={active ? 'var(--vs-primary)' : 'var(--vs-text-muted)'}
                        fontSize={11}
                        fontWeight={active ? 700 : 500}
                      >
                        {payload.value}
                      </text>
                      <text
                        x={0}
                        y={28}
                        textAnchor="middle"
                        fill={active ? 'var(--vs-primary)' : 'var(--vs-text-muted)'}
                        fontSize={11}
                        fontWeight={active ? 700 : 400}
                      >
                        {row?.date_num}
                      </text>
                    </g>
                  );
                }}
              />
              <YAxis domain={[0, Math.ceil(maxObserved)]} tick={{ fontSize: 11, fill: 'var(--vs-text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--vs-surface)',
                  border: '1px solid var(--vs-border)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(v: number) => [`${v} ${chip === 'Calories' ? 'kcal' : chip === 'Overall' ? '%' : 'g'}`, chip]}
              />
              <ReferenceLine
                y={targetVal}
                stroke="#10A37F"
                strokeDasharray="4 4"
                label={{ value: `Target: ${Math.round(targetVal)}`, position: 'insideTopRight', fill: '#10A37F', fontSize: 11 }}
              />
              <Bar dataKey="value" radius={[8, 8, 2, 2]} maxBarSize={36}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={entry.date || idx}
                    fill={
                      entry.value === 0
                        ? 'rgba(148,163,184,0.25)'
                        : entry.is_today
                          ? '#10A37F'
                          : '#026C54'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {summary?.ai_trend_insight && (
        <p className="text-xs text-[var(--vs-text-muted)] bg-[var(--vs-surface-alt)] px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)]">
          {summary.ai_trend_insight}
        </p>
      )}
    </div>
  );
}
