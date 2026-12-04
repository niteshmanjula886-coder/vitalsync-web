import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Play, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { gymApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function WorkoutHistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const workoutsQ = useQuery({
    queryKey: ['gym-workouts-all', user?.id],
    queryFn: () => gymApi.getGymWorkouts(id).then((r) => r.data.workout_sessions),
    enabled: Boolean(user?.email),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workout History"
        subtitle="Review past strength workouts or reuse any split template"
        backTo={() => navigate('/gym')}
      />
      <SurfaceCard>
        {(workoutsQ.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No workout sessions recorded yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {workoutsQ.data!.map((w) => (
              <div key={w.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{w.name}</span>
                    <StatusPill label={w.split || 'CUSTOM'} tone="optimal" />
                  </div>
                  <p className="text-xs text-[var(--vs-text-muted)] mt-1">
                    {w.dateString || w.timestampFormatted} · {w.durationMinutes}m · {Math.round(w.totalVolumeKg)} kg ·{' '}
                    {w.estimatedCaloriesBurned} kcal
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/gym/active-workout?split=${encodeURIComponent(w.split || 'PUSH')}`)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--vs-surface-alt)] text-xs font-semibold hover:bg-[var(--vs-mint)]"
                  >
                    <Play className="w-3.5 h-3.5" /> Reuse Split
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await gymApi.deleteGymWorkout({ ...id, id: Number(w.id) });
                      void qc.invalidateQueries({ queryKey: ['gym-workouts-all'] });
                    }}
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
