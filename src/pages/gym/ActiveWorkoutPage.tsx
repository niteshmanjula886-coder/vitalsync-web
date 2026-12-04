import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { gymApi } from '../../services/endpoints';
import type { ExerciseDto, WorkoutExerciseDto } from '../../types/api';
import { Modal, PageHeader, SurfaceCard } from '../../components/common/Cards';

const SPLIT_DEFAULTS: Record<string, ExerciseDto[]> = {
  PUSH: [
    { id: 'push_1', name: 'Barbell Bench Press', targetMuscle: 'Chest', defaultWeightKg: 60, defaultReps: 10 },
    { id: 'push_2', name: 'Overhead Barbell Press', targetMuscle: 'Front Delts', defaultWeightKg: 40, defaultReps: 10 },
    { id: 'push_5', name: 'Cable Triceps Pushdown', targetMuscle: 'Triceps', defaultWeightKg: 25, defaultReps: 12 },
  ],
  PULL: [
    { id: 'pull_1', name: 'Wide-Grip Lat Pulldown', targetMuscle: 'Lats', defaultWeightKg: 55, defaultReps: 12 },
    { id: 'pull_2', name: 'Barbell Bent-Over Row', targetMuscle: 'Middle Back', defaultWeightKg: 60, defaultReps: 10 },
    { id: 'pull_5', name: 'Barbell Biceps Curl', targetMuscle: 'Biceps', defaultWeightKg: 30, defaultReps: 10 },
  ],
  LEGS: [
    { id: 'leg_1', name: 'Barbell Back Squat', targetMuscle: 'Quads & Glutes', defaultWeightKg: 80, defaultReps: 8 },
    { id: 'leg_2', name: 'Romanian Deadlift', targetMuscle: 'Hamstrings', defaultWeightKg: 70, defaultReps: 10 },
    { id: 'leg_4', name: 'Leg Extension', targetMuscle: 'Quads', defaultWeightKg: 45, defaultReps: 15 },
  ],
};

export function ActiveWorkoutPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const qc = useQueryClient();

  const split = (params.get('split') || 'PUSH').toUpperCase();
  const [elapsedSec, setElapsedSec] = useState(0);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [blocks, setBlocks] = useState<WorkoutExerciseDto[]>(() =>
    (SPLIT_DEFAULTS[split] || SPLIT_DEFAULTS.PUSH).map((ex) => ({
      exercise: ex,
      sets: [
        { setNumber: 1, reps: ex.defaultReps, weightKg: ex.defaultWeightKg, isCompleted: false },
        { setNumber: 2, reps: ex.defaultReps, weightKg: ex.defaultWeightKg, isCompleted: false },
        { setNumber: 3, reps: ex.defaultReps, weightKg: ex.defaultWeightKg, isCompleted: false },
      ],
    }))
  );

  const exLibraryQ = useQuery({
    queryKey: ['gym-exercises', user?.email],
    queryFn: () => gymApi.getExercises(user?.email || '').then((r) => r.data.exercises),
    enabled: Boolean(user?.email && pickerOpen),
  });

  useEffect(() => {
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);

  const totalVolumeKg = blocks.reduce(
    (sum, b) =>
      sum + b.sets.filter((st) => st.isCompleted).reduce((s2, st) => s2 + st.reps * st.weightKg, 0),
    0
  );
  const completedSets = blocks.reduce((sum, b) => sum + b.sets.filter((st) => st.isCompleted).length, 0);
  const estCalories = Math.max(Math.round((elapsedSec / 60) * 6.5), Math.round(completedSets * 12));

  const updateSet = (exIdx: number, setIdx: number, patch: Partial<{ reps: number; weightKg: number; isCompleted: boolean }>) => {
    setBlocks((prev) =>
      prev.map((b, i) =>
        i !== exIdx
          ? b
          : {
              ...b,
              sets: b.sets.map((st, j) => (j !== setIdx ? st : { ...st, ...patch })),
            }
      )
    );
  };

  const handleFinish = async () => {
    if (!user?.email) return;
    setSaving(true);
    try {
      await gymApi.saveGymWorkout({
        user_id: user.id,
        email: user.email,
        split_name: `${split} Workout`,
        duration_minutes: Math.max(1, Math.round(elapsedSec / 60)),
        total_volume_kg: Math.round(totalVolumeKg * 10) / 10,
        total_sets: completedSets,
        calories_burned: estCalories,
        exercises: blocks,
      });
      void qc.invalidateQueries({ queryKey: ['gym-workouts'] });
      void qc.invalidateQueries({ queryKey: ['gym-analytics'] });
      navigate('/gym');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Active ${split} Session`}
        subtitle={`Elapsed ${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')} · ${completedSets} sets · ${Math.round(totalVolumeKg)} kg volume`}
        backTo={() => navigate('/gym/splits')}
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Exercise
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
            >
              <CheckCircle2 className="w-4 h-4" /> {saving ? 'Saving...' : 'Finish Workout'}
            </button>
          </div>
        }
      />

      <div className="space-y-4">
        {blocks.map((block, bIdx) => (
          <SurfaceCard key={`${block.exercise.id}_${bIdx}`} className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{block.exercise.name}</h3>
                <p className="text-xs text-[var(--vs-text-muted)]">{block.exercise.targetMuscle}</p>
              </div>
              <button
                type="button"
                onClick={() => setBlocks((prev) => prev.filter((_, idx) => idx !== bIdx))}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {block.sets.map((st, sIdx) => (
                <div key={sIdx} className="grid grid-cols-12 gap-2 items-center text-xs">
                  <span className="col-span-2 font-semibold text-[var(--vs-text-muted)]">Set {st.setNumber}</span>
                  <div className="col-span-4 flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      value={st.weightKg}
                      onChange={(e) => updateSet(bIdx, sIdx, { weightKg: Number(e.target.value) || 0 })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--vs-border)] bg-[var(--vs-bg)]"
                    />
                    <span>kg</span>
                  </div>
                  <div className="col-span-4 flex items-center gap-1">
                    <input
                      type="number"
                      value={st.reps}
                      onChange={(e) => updateSet(bIdx, sIdx, { reps: Number(e.target.value) || 0 })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--vs-border)] bg-[var(--vs-bg)]"
                    />
                    <span>reps</span>
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => updateSet(bIdx, sIdx, { isCompleted: !st.isCompleted })}
                      className={`p-2 rounded-lg border ${
                        st.isCompleted
                          ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                          : 'border-[var(--vs-border)] bg-[var(--vs-surface-alt)]'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setBlocks((prev) =>
                  prev.map((b, i) =>
                    i !== bIdx
                      ? b
                      : {
                          ...b,
                          sets: [
                            ...b.sets,
                            {
                              setNumber: b.sets.length + 1,
                              reps: b.exercise.defaultReps,
                              weightKg: b.exercise.defaultWeightKg,
                              isCompleted: false,
                            },
                          ],
                        }
                  )
                )
              }
              className="text-xs font-semibold text-[var(--vs-primary)] hover:underline"
            >
              + Add Set
            </button>
          </SurfaceCard>
        ))}
      </div>

      <Modal open={pickerOpen} title="Add Exercise from Library" onClose={() => setPickerOpen(false)}>
        <div className="space-y-2">
          {(exLibraryQ.data ?? []).map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setBlocks((prev) => [
                  ...prev,
                  {
                    exercise: ex,
                    sets: [{ setNumber: 1, reps: ex.defaultReps, weightKg: ex.defaultWeightKg, isCompleted: false }],
                  },
                ]);
                setPickerOpen(false);
              }}
              className="w-full p-3 rounded-xl bg-[var(--vs-surface-alt)] hover:bg-[var(--vs-mint)] text-left flex justify-between"
            >
              <span className="text-sm font-semibold">{ex.name}</span>
              <span className="text-xs text-[var(--vs-text-muted)]">{ex.targetMuscle}</span>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
