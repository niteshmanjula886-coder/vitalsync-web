import React, { useState } from 'react';
import { Modal, StatusPill } from './Cards';
import { vitalsApi } from '../../services/endpoints';
import { extractApiError } from '../../services/apiClient';
import { evaluateBloodPressure } from '../../utils/healthEvaluators';

export type QuickVitalMode = 'heart_rate' | 'spo2' | 'blood_pressure';

export function QuickLogVitalsModal({
  open,
  mode,
  userId,
  email,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: QuickVitalMode;
  userId?: number;
  email: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [bpm, setBpm] = useState('72');
  const [spo2, setSpo2] = useState('98');
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bpEval = evaluateBloodPressure(Number(systolic), Number(diastolic));

  const title =
    mode === 'heart_rate'
      ? 'Log Heart Rate Reading'
      : mode === 'spo2'
        ? 'Log SpO2 Oxygen Level'
        : 'Log Blood Pressure';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload: {
        user_id?: number;
        email: string;
        heart_rate?: number;
        spo2?: number;
        systolic?: number;
        diastolic?: number;
        source: string;
        notes?: string;
      } = {
        user_id: userId,
        email,
        source: 'Web Manual Entry',
        notes: notes.trim() || undefined,
      };
      if (mode === 'heart_rate') {
        const val = Number(bpm);
        if (!Number.isFinite(val) || val < 30 || val > 240) throw new Error('Heart rate must be between 30 and 240 BPM');
        payload.heart_rate = Math.round(val);
      } else if (mode === 'spo2') {
        const val = Number(spo2);
        if (!Number.isFinite(val) || val < 60 || val > 100) throw new Error('SpO2 must be between 60% and 100%');
        payload.spo2 = Math.round(val);
      } else {
        const sys = Number(systolic);
        const dia = Number(diastolic);
        if (!Number.isFinite(sys) || sys < 50 || sys > 260) throw new Error('Systolic must be 50–260 mmHg');
        if (!Number.isFinite(dia) || dia < 30 || dia > 160) throw new Error('Diastolic must be 30–160 mmHg');
        payload.systolic = Math.round(sys);
        payload.diastolic = Math.round(dia);
      }
      const res = await vitalsApi.logManualVitals(payload);
      if (!res.data.success) throw new Error(res.data.message || 'Could not save vital reading');
      onSaved();
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save vital reading'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'heart_rate' && (
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">
              Beats Per Minute (BPM)
            </label>
            <input
              type="number"
              min={30}
              max={240}
              value={bpm}
              onChange={(e) => setBpm(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-base font-semibold"
              required
            />
          </div>
        )}

        {mode === 'spo2' && (
          <div>
            <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">
              Blood Oxygen Saturation (%)
            </label>
            <input
              type="number"
              min={60}
              max={100}
              value={spo2}
              onChange={(e) => setSpo2(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-base font-semibold"
              required
            />
          </div>
        )}

        {mode === 'blood_pressure' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">
                  Systolic (mmHg)
                </label>
                <input
                  type="number"
                  min={50}
                  max={260}
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-base font-semibold"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">
                  Diastolic (mmHg)
                </label>
                <input
                  type="number"
                  min={30}
                  max={160}
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-base font-semibold"
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--vs-surface-alt)] border border-[var(--vs-border)]">
              <span className="text-xs font-medium text-[var(--vs-text-muted)]">AHA Classification</span>
              <StatusPill
                label={bpEval.statusTitle}
                tone={
                  bpEval.urgency === 'MEDICAL_ATTENTION'
                    ? 'critical'
                    : bpEval.urgency === 'NEEDS_IMPROVEMENT'
                      ? 'warning'
                      : 'optimal'
                }
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1.5">
            Optional Notes (e.g., resting, post-workout)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add context..."
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
          />
        </div>

        {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--vs-border)] text-sm font-semibold hover:bg-[var(--vs-surface-alt)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Reading'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
