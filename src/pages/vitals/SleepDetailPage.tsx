import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlarmClock, Moon, RotateCcw, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sleepHydrationApi } from '../../services/endpoints';
import { getTodayDateStr } from '../../services/apiClient';
import { evaluateSleepMeta, formatMinutes } from '../../utils/healthEvaluators';
import { Modal, PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

type SoundKind = 'none' | 'white' | 'rain' | 'brown';
type AudioEventType = 'SNORING' | 'DREAM_TALK' | 'COUGHING' | 'UNCLASSIFIED';

interface SleepAudioEvent {
  id: string;
  type: AudioEventType;
  label: string;
  timestamp: string;
  peakDb: number;
  avgDb: number;
  durationSec: number;
  confidence: number;
}

const SLEEP_AUDIO_KEY = 'vitalsync_sleep_audio_events';

function computeDurationMinutes(bed: string, wake: string): number {
  const [bh, bm] = bed.split(':').map(Number);
  const [wh, wm] = wake.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => !Number.isFinite(n))) return 0;
  let start = bh * 60 + bm;
  let end = wh * 60 + wm;
  if (end <= start) end += 24 * 60;
  return end - start;
}

export function SleepDetailPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const sleepQ = useQuery({
    queryKey: ['sleep-detail', user?.id, getTodayDateStr()],
    queryFn: () => sleepHydrationApi.getSleep(id, getTodayDateStr()).then((r) => r.data.sleep),
    enabled: Boolean(user?.email),
  });

  const [bedtime, setBedtime] = useState('22:30');
  const [wakeTime, setWakeTime] = useState('06:45');
  const [saving, setSaving] = useState(false);

  // Ambient Sound via Web Audio API
  const [ambient, setAmbient] = useState<SoundKind>('none');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Wake alarm state (browser notification/tone when tab active)
  const [alarmTime, setAlarmTime] = useState('06:45');
  const [alarmEnabled, setAlarmEnabled] = useState(false);

  // Sleep Audio Events interactive filtering & inspection (parity with SleepDetailScreen.kt)
  const [selectedCategory, setSelectedCategory] = useState<AudioEventType | null>(null);
  const [inspectedEvent, setInspectedEvent] = useState<SleepAudioEvent | null>(null);
  const [audioEvents, setAudioEvents] = useState<SleepAudioEvent[]>(() => {
    try {
      const raw = localStorage.getItem(SLEEP_AUDIO_KEY);
      return raw ? (JSON.parse(raw) as SleepAudioEvent[]) : [];
    } catch {
      return [];
    }
  });

  const persistAudioEvents = (next: SleepAudioEvent[]) => {
    setAudioEvents(next);
    localStorage.setItem(SLEEP_AUDIO_KEY, JSON.stringify(next));
  };

  useEffect(() => {
    return () => {
      sourceRef.current?.stop();
      void audioCtxRef.current?.close();
    };
  }, []);

  const toggleAmbient = (kind: SoundKind) => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch {
        // ignore
      }
      sourceRef.current = null;
    }
    if (ambient === kind || kind === 'none') {
      setAmbient('none');
      return;
    }

    const ctx = audioCtxRef.current || new AudioContext();
    audioCtxRef.current = ctx;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown' || kind === 'rain') {
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= kind === 'rain' ? 1.8 : 2.5;
      } else {
        output[i] = white * 0.15;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    sourceRef.current = src;
    setAmbient(kind);
  };

  const s = sleepQ.data;
  const durationMins = s?.duration_minutes ?? 0;
  const sleepMeta = evaluateSleepMeta(durationMins);

  const handleLogSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setSaving(true);
    const mins = computeDurationMinutes(bedtime, wakeTime);
    const meta = evaluateSleepMeta(mins);
    await sleepHydrationApi.logSleep({
      ...id,
      date_string: getTodayDateStr(),
      bedtime,
      wake_time: wakeTime,
      duration_minutes: mins,
      sleep_score: meta.score,
      quality_label: meta.label,
    });
    setSaving(false);
    void qc.invalidateQueries({ queryKey: ['sleep-detail'] });
    void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
  };

  const handleResetSleep = async () => {
    await sleepHydrationApi.resetSleep(id, getTodayDateStr());
    void qc.invalidateQueries({ queryKey: ['sleep-detail'] });
    void qc.invalidateQueries({ queryKey: ['vitals-summary'] });
  };

  const counts = {
    SNORING: audioEvents.filter((e) => e.type === 'SNORING').length,
    DREAM_TALK: audioEvents.filter((e) => e.type === 'DREAM_TALK').length,
    COUGHING: audioEvents.filter((e) => e.type === 'COUGHING').length,
  };

  const visibleEvents = selectedCategory
    ? audioEvents.filter((e) => e.type === selectedCategory)
    : audioEvents;

  const deepMins = Math.round(durationMins * 0.22);
  const remMins = Math.round(durationMins * 0.23);
  const lightMins = Math.max(0, durationMins - deepMins - remMins);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sleep Tracker & Audio Insights"
        subtitle="Log sleep schedule, listen to soothing ambient soundscapes, and review nightly audio events"
        backTo={() => navigate('/vitals')}
        action={
          durationMins > 0 && (
            <button
              type="button"
              onClick={handleResetSleep}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--vs-border)] text-xs font-semibold hover:bg-[var(--vs-surface-alt)]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Today
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-3xl p-6 bg-[var(--vs-wellness-bg)] text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-200">Last Night&apos;s Sleep</span>
              <Moon className="w-5 h-5 text-purple-200" />
            </div>
            <p className="text-4xl font-extrabold mt-3">{s?.duration_formatted || formatMinutes(durationMins)}</p>
            <p className="text-sm text-purple-100 mt-1">
              Score: {s?.sleep_score ?? sleepMeta.score}% · {s?.quality || sleepMeta.label}
            </p>
          </div>

          {durationMins > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-6 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-white/10">
                <p className="text-purple-200">Deep</p>
                <p className="font-bold mt-0.5">{formatMinutes(deepMins)}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/10">
                <p className="text-purple-200">REM</p>
                <p className="font-bold mt-0.5">{formatMinutes(remMins)}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/10">
                <p className="text-purple-200">Light</p>
                <p className="font-bold mt-0.5">{formatMinutes(lightMins)}</p>
              </div>
            </div>
          )}
        </div>

        <SurfaceCard className="lg:col-span-7 space-y-5">
          <h3 className="font-bold text-base">Log Sleep Schedule</h3>
          <form onSubmit={handleLogSleep} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Bedtime</label>
              <input
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Wake Time</label>
              <input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="py-2.5 px-4 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : `Log (${formatMinutes(computeDurationMinutes(bedtime, wakeTime))})`}
            </button>
          </form>

          <div className="pt-4 border-t border-[var(--vs-border)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--vs-text-muted)] flex items-center gap-1.5">
                {ambient === 'none' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[var(--vs-primary)]" />}
                Ambient Sleep Soundscape (Web Audio)
              </p>
              <div className="flex flex-wrap gap-2">
                {(['rain', 'white', 'brown'] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => toggleAmbient(kind)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize border ${
                      ambient === kind
                        ? 'bg-[var(--vs-primary)] text-white border-[var(--vs-primary)]'
                        : 'border-[var(--vs-border)] bg-[var(--vs-surface-alt)]'
                    }`}
                  >
                    {kind === 'rain' ? 'Gentle Rain' : kind === 'white' ? 'White Noise' : 'Warm Brown Noise'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <AlarmClock className="w-4 h-4 text-[var(--vs-primary)]" />
              <input
                type="time"
                value={alarmTime}
                onChange={(e) => setAlarmTime(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--vs-border)] bg-[var(--vs-bg)] text-xs"
              />
              <button
                type="button"
                onClick={() => setAlarmEnabled(!alarmEnabled)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                  alarmEnabled ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
                }`}
              >
                {alarmEnabled ? 'Alarm ON' : 'Alarm OFF'}
              </button>
            </div>
          </div>
        </SurfaceCard>
      </div>

      {/* Sleep Audio Events (Interactive Filter / Inspect / Delete) */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base">Sleep Audio Events</h3>
            <p className="text-xs text-[var(--vs-text-muted)]">
              Tap a category card to filter or tap again to show all recorded events (synced from mobile audio detector or added manually).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { type: 'SNORING' as const, label: 'Snoring', count: counts.SNORING },
              { type: 'DREAM_TALK' as const, label: 'Dream Talk', count: counts.DREAM_TALK },
              { type: 'COUGHING' as const, label: 'Coughing', count: counts.COUGHING },
            ]
          ).map((c) => {
            const active = selectedCategory === c.type;
            return (
              <button
                key={c.type}
                type="button"
                onClick={() => setSelectedCategory(active ? null : c.type)}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  active
                    ? 'border-[var(--vs-primary)] bg-[var(--vs-mint)]/50'
                    : 'border-[var(--vs-border)] bg-[var(--vs-surface-alt)]'
                }`}
              >
                <p className="text-xs text-[var(--vs-text-muted)]">{c.label}</p>
                <p className="text-xl font-bold mt-1">{c.count}</p>
              </button>
            );
          })}
        </div>

        {visibleEvents.length === 0 ? (
          <p className="text-xs text-[var(--vs-text-muted)]">
            No sleep audio events {selectedCategory ? `in ${selectedCategory}` : 'recorded yet'}. Browser tabs do not run continuous background audio classification; nightly microphone monitoring runs on the VitalSync Android app.
          </p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {visibleEvents.map((ev) => (
              <div
                key={ev.id}
                onClick={() => setInspectedEvent(ev)}
                className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--vs-surface-alt)] px-2 rounded-xl"
              >
                <div>
                  <p className="text-sm font-semibold">{ev.label}</p>
                  <p className="text-xs text-[var(--vs-text-muted)]">
                    {ev.timestamp} · Peak {ev.peakDb} dB · {ev.durationSec}s
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    persistAudioEvents(audioEvents.filter((x) => x.id !== ev.id));
                  }}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>

      <Modal open={Boolean(inspectedEvent)} title="Sleep Audio Event Details" onClose={() => setInspectedEvent(null)}>
        {inspectedEvent && (
          <div className="space-y-3 text-sm">
            <p className="font-bold text-base">{inspectedEvent.label}</p>
            <StatusPill label={inspectedEvent.type} tone="purple" />
            <div className="grid grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">Timestamp: {inspectedEvent.timestamp}</div>
              <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">Duration: {inspectedEvent.durationSec}s</div>
              <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">Peak Level: {inspectedEvent.peakDb} dB</div>
              <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">Confidence: {Math.round(inspectedEvent.confidence * 100)}%</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
