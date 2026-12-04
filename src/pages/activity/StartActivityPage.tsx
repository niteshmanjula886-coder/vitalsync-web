import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bike, Dumbbell, Footprints, History, Play } from 'lucide-react';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

const ACTIVITIES = [
  { type: 'walking', label: 'Walking', desc: 'Casual brisk walk or step goal tracking', icon: Footprints, defaultDist: 3, defaultMin: 35 },
  { type: 'running', label: 'Running', desc: 'Outdoor pace & endurance GPS run', icon: Play, defaultDist: 5, defaultMin: 30 },
  { type: 'cycling', label: 'Cycling', desc: 'Road ride distance, speed & calories', icon: Bike, defaultDist: 10, defaultMin: 40 },
  { type: 'workout', label: 'Outdoor Workout', desc: 'Timed HIIT, circuit, or bodyweight session', icon: Dumbbell, defaultDist: 1, defaultMin: 45 },
] as const;

export function StartActivityPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<(typeof ACTIVITIES)[number]['type']>('walking');
  const [goalType, setGoalType] = useState<'time' | 'distance'>('time');
  const [targetValue, setTargetValue] = useState('30');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Outdoor Activity Tracker"
        subtitle="Select an activity mode, optional distance or time target, and open live OpenStreetMap tracking"
        action={
          <button
            type="button"
            onClick={() => navigate('/activity/history')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] text-xs font-semibold hover:bg-[var(--vs-surface-alt)]"
          >
            <History className="w-4 h-4" /> Activity History
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ACTIVITIES.map((a) => {
          const Icon = a.icon;
          const active = selected === a.type;
          return (
            <SurfaceCard
              key={a.type}
              onClick={() => {
                setSelected(a.type);
                setTargetValue(String(goalType === 'time' ? a.defaultMin : a.defaultDist));
              }}
              className={active ? 'border-[var(--vs-primary)] ring-2 ring-[var(--vs-primary)]/20' : ''}
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${active ? 'bg-[var(--vs-primary)] text-white' : 'bg-[var(--vs-mint)] text-[var(--vs-primary)]'}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base mt-4">{a.label}</h3>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">{a.desc}</p>
            </SurfaceCard>
          );
        })}
      </div>

      <SurfaceCard className="max-w-xl space-y-4">
        <h3 className="font-bold text-base">Target Setup</h3>
        <div className="flex gap-2">
          {(['time', 'distance'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setGoalType(t)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize border ${
                goalType === t
                  ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                  : 'border-[var(--vs-border)] bg-[var(--vs-surface-alt)]'
              }`}
            >
              Target by {t}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">
            {goalType === 'time' ? 'Target Duration (minutes)' : 'Target Distance (km)'}
          </label>
          <input
            type="number"
            min={1}
            max={200}
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm font-semibold"
          />
        </div>

        <button
          type="button"
          onClick={() => navigate(`/activity/track/${selected}?goalType=${goalType}&target=${targetValue}`)}
          className="w-full py-3.5 rounded-2xl bg-[var(--vs-primary)] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95"
        >
          <Play className="w-4 h-4" /> Launch {selected.toUpperCase()} Map & Tracker
        </button>
      </SurfaceCard>
    </div>
  );
}
