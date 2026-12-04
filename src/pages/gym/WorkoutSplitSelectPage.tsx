import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Dumbbell, Play } from 'lucide-react';
import { gymApi } from '../../services/endpoints';
import { PageHeader, SurfaceCard } from '../../components/common/Cards';

const FALLBACK_SPLITS = [
  { split: 'PUSH', displayName: 'Push Day', description: 'Chest, Shoulders & Triceps hypertrophy' },
  { split: 'PULL', displayName: 'Pull Day', description: 'Back, Lats, Rear Delts & Biceps' },
  { split: 'LEGS', displayName: 'Legs Day', description: 'Quads, Hamstrings, Glutes & Calves' },
  { split: 'ARMS', displayName: 'Arms Focus', description: 'Biceps, Triceps & Forearm strength' },
  { split: 'CARDIO', displayName: 'Cardio & Conditioning', description: 'HIIT, Running, Rowing & Stamina' },
  { split: 'CUSTOM', displayName: 'Custom Session', description: 'Pick any exercises from your library' },
];

export function WorkoutSplitSelectPage() {
  const navigate = useNavigate();
  const splitsQ = useQuery({
    queryKey: ['gym-splits'],
    queryFn: () => gymApi.getSplits().then((r) => r.data.splits),
  });

  const splits = splitsQ.data?.length ? splitsQ.data : FALLBACK_SPLITS;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Choose Workout Split"
        subtitle="Select a structured training split to launch an active workout timer"
        backTo={() => navigate('/gym')}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {splits.map((s) => (
          <SurfaceCard key={s.split} onClick={() => navigate(`/gym/active-workout?split=${s.split}`)}>
            <div className="w-10 h-10 rounded-xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
              <Dumbbell className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base mt-4">{s.displayName}</h3>
            <p className="text-xs text-[var(--vs-text-muted)] mt-1">{s.description}</p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--vs-primary)] mt-4">
              <Play className="w-3.5 h-3.5" /> Start Session
            </span>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}
