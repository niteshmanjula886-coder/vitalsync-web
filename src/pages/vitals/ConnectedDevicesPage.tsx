import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Battery, Bluetooth, Plus, Watch } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { vitalsApi } from '../../services/endpoints';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function ConnectedDevicesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const id = { user_id: user?.id, email: user?.email || '' };

  const devicesQ = useQuery({
    queryKey: ['connected-devices', user?.id],
    queryFn: () => vitalsApi.getConnectedDevices(id).then((r) => r.data.devices),
    enabled: Boolean(user?.email),
  });

  const [deviceName, setDeviceName] = useState('');
  const [deviceType, setDeviceType] = useState('Smart Watch');
  const [bleStatus, setBleStatus] = useState<string | null>(null);
  const [liveBleHr, setLiveBleHr] = useState<number | null>(null);

  const webBleSupported = typeof navigator !== 'undefined' && 'bluetooth' in navigator;

  const handleWebBleScan = async () => {
    if (!webBleSupported) {
      setBleStatus('Web Bluetooth is not supported in this browser. Add or sync trackers manually below.');
      return;
    }
    try {
      setBleStatus('Opening browser Bluetooth chooser for Heart Rate service...');
      const bt = (navigator as unknown as {
        bluetooth: {
          requestDevice: (opts: { filters: Array<{ services: number[] }> }) => Promise<{
            name?: string;
            id: string;
            gatt?: {
              connect: () => Promise<{
                getPrimaryService: (svc: number) => Promise<{
                  getCharacteristic: (ch: number) => Promise<{
                    startNotifications: () => Promise<void>;
                    addEventListener: (ev: string, fn: (e: Event) => void) => void;
                  }>;
                }>;
              }>;
            };
          }>;
        };
      }).bluetooth;
      const device = await bt.requestDevice({ filters: [{ services: [0x180d] }] });
      setBleStatus(`Connected to ${device.name || 'Heart Rate Monitor'}`);
      const server = await device.gatt?.connect();
      const service = await server?.getPrimaryService(0x180d);
      const char = await service?.getCharacteristic(0x2a37);
      if (char) {
        await char.startNotifications();
        char.addEventListener('characteristicvaluechanged', (ev: Event) => {
          const val = (ev.target as unknown as { value?: DataView })?.value;
          if (!val) return;
          const flags = val.getUint8(0);
          const bpm = flags & 0x1 ? val.getUint16(1, true) : val.getUint8(1);
          setLiveBleHr(bpm);
          if (user?.email) {
            void vitalsApi.syncBluetoothVitals({
              ...id,
              mac_address: device.id,
              readings: [{ heart_rate: bpm, source: device.name || 'Web Bluetooth HR' }],
            });
          }
        });
      }
    } catch (err) {
      setBleStatus(err instanceof Error ? err.message : 'Bluetooth connection cancelled');
    }
  };

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !deviceName.trim()) return;
    await vitalsApi.addConnectedDevice({
      ...id,
      device_name: deviceName.trim(),
      device_type: deviceType,
      battery_level: 100,
      is_connected: true,
    });
    setDeviceName('');
    void qc.invalidateQueries({ queryKey: ['connected-devices'] });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Connected Devices & Wearables"
        subtitle="Manage synced health trackers or stream Heart Rate via Web Bluetooth (Chromium)"
        backTo={() => navigate('/vitals')}
        action={
          <button
            type="button"
            onClick={handleWebBleScan}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold"
          >
            <Bluetooth className="w-4 h-4" /> Pair Web BLE Monitor
          </button>
        }
      />

      {bleStatus && (
        <SurfaceCard className="flex items-center justify-between">
          <p className="text-sm font-medium">{bleStatus}</p>
          {liveBleHr !== null && <StatusPill label={`Live: ${liveBleHr} BPM`} tone="optimal" />}
        </SurfaceCard>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SurfaceCard className="space-y-3">
          <h3 className="font-bold text-base">Paired Trackers</h3>
          {(devicesQ.data?.length ?? 0) === 0 ? (
            <p className="text-sm text-[var(--vs-text-muted)]">No devices registered on your account yet.</p>
          ) : (
            <div className="space-y-2.5">
              {devicesQ.data!.map((d) => (
                <div key={d.id} className="p-3.5 rounded-xl bg-[var(--vs-surface-alt)] border border-[var(--vs-border)] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Watch className="w-5 h-5 text-[var(--vs-primary)]" />
                    <div>
                      <p className="text-sm font-semibold">{d.device_name}</p>
                      <p className="text-xs text-[var(--vs-text-muted)]">
                        {d.device_type} · {d.last_synced_formatted || 'Synced'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--vs-text-muted)]">
                      <Battery className="w-3.5 h-3.5" /> {d.battery_level}%
                    </span>
                    <StatusPill label={d.is_connected ? 'Connected' : 'Offline'} tone={d.is_connected ? 'optimal' : 'neutral'} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard>
          <h3 className="font-bold text-base mb-4">Register Tracker</h3>
          <form onSubmit={handleRegisterDevice} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Device Name</label>
              <input
                type="text"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="e.g., VitalSync Band Pro"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--vs-text-muted)] mb-1">Category</label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-bg)] text-sm"
              >
                <option value="Smart Watch">Smart Watch</option>
                <option value="Fitness Band">Fitness Band</option>
                <option value="Pulse Oximeter">Pulse Oximeter</option>
                <option value="BP Cuff">BP Cuff</option>
              </select>
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold">
              <Plus className="w-4 h-4" /> Register Device
            </button>
          </form>
        </SurfaceCard>
      </div>
    </div>
  );
}
