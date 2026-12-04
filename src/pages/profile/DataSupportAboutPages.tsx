import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/endpoints';
import { downloadJsonFile } from '../../utils/exportUtils';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function PermissionsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const permQ = useQuery({
    queryKey: ['health-permissions', user?.id],
    queryFn: () => profileApi.getPermissions(id).then((r) => r.data.permissions),
    enabled: Boolean(user?.email),
  });

  const p = permQ.data;
  const rows = [
    { key: 'vital_signs', label: 'Vital Signs (HR, SpO2, BP)', val: p?.vital_signs ?? true },
    { key: 'activity', label: 'Activity & Step Tracking', val: p?.activity ?? true },
    { key: 'sleep', label: 'Sleep Logs & Schedules', val: p?.sleep ?? true },
    { key: 'hydration', label: 'Hydration Intake', val: p?.hydration ?? false },
    { key: 'write_health_data', label: 'Write & Sync Health Data', val: p?.write_health_data ?? true },
  ] as const;

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Health Permissions" subtitle="Manage VitalSync data read/write access" backTo={() => navigate('/profile')} />
      <SurfaceCard className="divide-y divide-[var(--vs-border)]">
        {rows.map((r) => (
          <div key={r.key} className="py-3.5 flex items-center justify-between">
            <span className="text-sm font-medium">{r.label}</span>
            <button
              type="button"
              onClick={async () => {
                await profileApi.updatePermissions({ ...id, [r.key]: !r.val });
                void qc.invalidateQueries({ queryKey: ['health-permissions'] });
              }}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold ${
                r.val ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'bg-[var(--vs-surface-alt)] text-[var(--vs-text-muted)]'
              }`}
            >
              {r.val ? 'Allowed' : 'Denied'}
            </button>
          </div>
        ))}
      </SurfaceCard>
    </div>
  );
}

export function DataManagementPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const id = { user_id: user?.id, email: user?.email || '' };
  const [exporting, setExporting] = useState(false);

  const storageQ = useQuery({
    queryKey: ['storage-info', user?.id],
    queryFn: () => profileApi.getStorageInfo(id).then((r) => r.data.storage),
    enabled: Boolean(user?.email),
  });

  const st = storageQ.data;

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Data Management & Export" subtitle="Inspect health storage usage and export your MySQL archive" backTo={() => navigate('/profile')} />
      <SurfaceCard className="space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Total</p>
            <p className="font-bold text-lg mt-1">{st?.total_mb ?? 24} MB</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Health Data</p>
            <p className="font-bold text-lg mt-1">{st?.health_data_mb ?? 18.6} MB</p>
          </div>
          <div className="p-3 rounded-xl bg-[var(--vs-surface-alt)]">
            <p className="text-xs text-[var(--vs-text-muted)]">Cache</p>
            <p className="font-bold text-lg mt-1">{st?.cache_mb ?? 5.4} MB</p>
          </div>
        </div>
        <button
          type="button"
          disabled={exporting}
          onClick={async () => {
            setExporting(true);
            try {
              const res = await profileApi.exportHealthData(id);
              downloadJsonFile(res.data, `vitalsync-export-${user?.id || 'user'}.json`);
            } finally {
              setExporting(false);
            }
          }}
          className="w-full py-3 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" /> {exporting ? 'Preparing Archive...' : 'Download JSON Health Export'}
        </button>
      </SurfaceCard>
    </div>
  );
}

export function SupportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const ticketsQ = useQuery({
    queryKey: ['support-tickets', user?.id],
    queryFn: () => profileApi.getSupportTickets(id).then((r) => r.data),
    enabled: Boolean(user?.email),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    await profileApi.submitSupportTicket({ ...id, subject: subject.trim(), message: message.trim() });
    setSubject('');
    setMessage('');
    void qc.invalidateQueries({ queryKey: ['support-tickets'] });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Help & Support" subtitle={ticketsQ.data?.email_support || 'Reach VitalSync technical support'} backTo={() => navigate('/profile')} />
      <SurfaceCard>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket Subject"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
            required
          />
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue or question..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
            required
          />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
            Submit Ticket
          </button>
        </form>
      </SurfaceCard>

      <SurfaceCard>
        <h3 className="font-bold text-base mb-3">Previous Tickets</h3>
        {(ticketsQ.data?.tickets?.length ?? 0) === 0 ? (
          <p className="text-sm text-[var(--vs-text-muted)]">No support tickets submitted yet.</p>
        ) : (
          <div className="divide-y divide-[var(--vs-border)]">
            {ticketsQ.data!.tickets.map((t) => (
              <div key={t.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">{t.subject}</p>
                  <p className="text-xs text-[var(--vs-text-muted)] mt-1">{t.message}</p>
                </div>
                <StatusPill label={t.status} />
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}

export function AboutPage() {
  const navigate = useNavigate();
  const verQ = useQuery({
    queryKey: ['app-version'],
    queryFn: () => profileApi.getAppVersion().then((r) => r.data),
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="About VitalSync & Privacy Policy" subtitle="Platform release version & data commitment" backTo={() => navigate('/profile')} />
      <SurfaceCard className="space-y-3">
        <h3 className="font-bold text-base">VitalSync Web Client + PHP/MySQL Backend</h3>
        <p className="text-sm text-[var(--vs-text-muted)]">
          Version: <strong>{verQ.data?.version_name || '1.0 - Stable'}</strong> ({verQ.data?.build_type || 'Release'})
        </p>
        <ul className="list-disc pl-5 text-xs text-[var(--vs-text-muted)] space-y-1">
          {(verQ.data?.features ?? ['Vitals Telemetry', 'IFCT + USDA Nutrition Engine', 'OpenStreetMap Activity Tracker', 'AI Health Assistant']).map(
            (f, i) => (
              <li key={i}>{f}</li>
            )
          )}
        </ul>
      </SurfaceCard>
      <SurfaceCard className="space-y-2">
        <h3 className="font-bold text-base">Privacy Policy</h3>
        <p className="text-xs text-[var(--vs-text-muted)] leading-relaxed">
          All personal biometrics, workout sessions, nutrition logs, and AI chat threads are stored strictly scoped to your VitalSync account ID in your configured MySQL database. AI insights are informational only and do not constitute clinical diagnosis.
        </p>
      </SurfaceCard>
    </div>
  );
}
