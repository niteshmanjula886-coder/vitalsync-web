import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { gymApi } from '../../services/endpoints';
import { Modal, PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function ExerciseLibraryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const email = user?.email || '';

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState('Chest');
  const [weightKg, setWeightKg] = useState('20');
  const [reps, setReps] = useState('10');

  const exQ = useQuery({
    queryKey: ['gym-exercises', email],
    queryFn: () => gymApi.getExercises(email).then((r) => r.data.exercises),
    enabled: Boolean(email),
  });

  const filtered = (exQ.data ?? []).filter(
    (e) =>
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      e.targetMuscle.toLowerCase().includes(query.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name.trim()) return;
    await gymApi.addCustomExercise({
      email,
      name: name.trim(),
      target_muscle: muscle,
      default_weight_kg: Number(weightKg) || 20,
      default_reps: Number(reps) || 10,
    });
    setName('');
    setModalOpen(false);
    void qc.invalidateQueries({ queryKey: ['gym-exercises'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exercise Library"
        subtitle="Browse curated movements and add your own custom gym exercises"
        backTo={() => navigate('/gym')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Custom Exercise
          </button>
        }
      />

      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)]">
        <Search className="w-4 h-4 text-[var(--vs-text-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exercise name or muscle group..."
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ex) => (
          <SurfaceCard key={ex.id}>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-sm">{ex.name}</h3>
              {ex.isCustom && <StatusPill label="Custom" tone="purple" />}
            </div>
            <p className="text-xs text-[var(--vs-text-muted)] mt-1">Target: {ex.targetMuscle}</p>
            <p className="text-xs font-semibold text-[var(--vs-primary)] mt-3">
              Default: {ex.defaultWeightKg} kg × {ex.defaultReps} reps
            </p>
          </SurfaceCard>
        ))}
      </div>

      <Modal open={modalOpen} title="Add Custom Exercise" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Exercise Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Target Muscle</label>
            <input
              type="text"
              value={muscle}
              onChange={(e) => setMuscle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Default Weight (kg)</label>
              <input
                type="number"
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Default Reps</label>
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              />
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Save Exercise
          </button>
        </form>
      </Modal>
    </div>
  );
}
