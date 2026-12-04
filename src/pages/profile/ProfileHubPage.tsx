import { useNavigate } from 'react-router-dom';
import {
  AlarmClock,
  Bell,
  Bluetooth,
  Database,
  HelpCircle,
  Info,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
  Target,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDisplayName, getUserInitials } from '../../utils/healthEvaluators';
import { resolveBackendAssetUrl } from '../../services/apiClient';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function ProfileHubPage() {
  const { user, healthGoals, logout } = useAuth();
  const navigate = useNavigate();

  const name = getDisplayName(user);
  const initials = getUserInitials(user);
  const avatarUrl = resolveBackendAssetUrl(user?.avatar_url || user?.image_url || user?.profile_image_url);

  const items = [
    { title: 'Personal Information', desc: 'Profile details, biometrics & avatar', to: '/profile/personal-info', icon: UserIcon },
    { title: 'Health Goals', desc: `Goal: ${healthGoals?.primary_goal || user?.primary_goal || 'Improve Fitness'}`, to: '/profile/health-goals', icon: Target },
    { title: 'Reminders', desc: 'Daily medication, hydration & workout alerts', to: '/profile/reminders', icon: AlarmClock },
    { title: 'Connected Devices', desc: 'Smartwatches & Web Bluetooth HR sensors', to: '/vitals/devices', icon: Bluetooth },
    { title: 'Notifications', desc: 'Inbox & clinical alert feed', to: '/profile/notifications', icon: Bell },
    { title: 'Settings & Password', desc: 'Theme, units, auto-logout & change password', to: '/profile/settings', icon: Settings },
    { title: 'Privacy & Sessions', desc: 'Active devices, AI insights & analytics', to: '/profile/privacy', icon: Lock },
    { title: 'Health Permissions', desc: 'Vitals, activity, sleep & hydration access', to: '/profile/permissions', icon: ShieldCheck },
    { title: 'Data Management', desc: 'Storage metrics & JSON health export', to: '/profile/data-management', icon: Database },
    { title: 'Help & Support', desc: 'Submit tickets & inspect responses', to: '/profile/support', icon: HelpCircle },
    { title: 'About & Privacy Policy', desc: 'Version history & clinical privacy notice', to: '/profile/about', icon: Info },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Profile & Preferences" subtitle="Manage your VitalSync account, targets, devices & privacy" />

      <SurfaceCard className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="w-16 h-16 rounded-full object-cover border border-[var(--vs-border)]" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[var(--vs-primary)] text-white flex items-center justify-center text-xl font-bold">
              {initials}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold">{name}</h2>
            <p className="text-sm text-[var(--vs-text-muted)]">{user?.email}</p>
            <div className="mt-2">
              <StatusPill label={user?.primary_goal || 'Improve Fitness'} tone="optimal" />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-semibold hover:bg-rose-500/25"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </SurfaceCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <SurfaceCard key={item.to} onClick={() => navigate(item.to)}>
              <div className="w-9 h-9 rounded-xl bg-[var(--vs-mint)] text-[var(--vs-primary)] flex items-center justify-center">
                <Icon className="w-4.5 h-4.5" />
              </div>
              <h3 className="font-bold text-sm mt-3">{item.title}</h3>
              <p className="text-xs text-[var(--vs-text-muted)] mt-1">{item.desc}</p>
            </SurfaceCard>
          );
        })}
      </div>
    </div>
  );
}
