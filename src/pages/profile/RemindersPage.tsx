import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { Modal, PageHeader, SurfaceCard } from '../../components/common/Cards';

export function RemindersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const remQ = useQuery({
    queryKey: ['reminders', user?.id],
    queryFn: () => profileApi.getReminders(id).then((r) => r.data.reminders),
    enabled: Boolean(user?.email),
  });

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00 AM');
  const [frequency, setFrequency] = useState('Every day');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !title.trim()) return;
    await profileApi.addReminder({
      user_id: user.id,
      email: user.email,
      title: title.trim(),
      time,
      frequency,
      is_enabled: true,
    });
    setTitle('');
    setOpen(false);
    void qc.invalidateQueries({ queryKey: ['reminders'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Reminders"
        subtitle="Manage recurring hydration, vitals, sleep & medication schedules"
        backTo={() => navigate('/profile')}
        action={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Reminder
          </button>
        }
      />

      <SurfaceCard>
        {(remQ.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No reminders configured yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {remQ.data!.map((r) => (
              <div key={r.id} className="py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">{r.title}</p>
                  <p className="text-xs text-[var(--vs-text-muted)]">{r.time} · {r.frequency}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await profileApi.updateReminder({ ...id, id: r.id, is_enabled: !r.is_enabled });
                      void qc.invalidateQueries({ queryKey: ['reminders'] });
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      r.is_enabled ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
                    }`}
                  >
                    {r.is_enabled ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!user?.id) return;
                      await profileApi.deleteReminder(r.id, user.id);
                      void qc.invalidateQueries({ queryKey: ['reminders'] });
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>

      <Modal open={open} title="Add Health Reminder" onClose={() => setOpen(false)}>
        <form onSubmit={handleAdd} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Drink 250ml Water" className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Time</label>
            <input type="text" value={time} onChange={(e) => setTime(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Frequency</label>
            <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm">
              <option value="Every day">Every day</option>
              <option value="Weekdays">Weekdays</option>
              <option value="Weekends">Weekends</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Create Reminder
          </button>
        </form>
      </Modal>
    </div>
  );
}
