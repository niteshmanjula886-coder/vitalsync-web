import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Dumbbell,
  HeartPulse,
  Home,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getDisplayName, getUserInitials } from '../../utils/healthEvaluators';
import { resolveBackendAssetUrl } from '../../services/apiClient';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/vitals', label: 'Vitals', icon: HeartPulse, end: false },
  { to: '/ai', label: 'AI Insights', icon: Sparkles, end: false },
  { to: '/gym', label: 'Gym & Fuel', icon: Dumbbell, end: false },
  { to: '/profile', label: 'Profile', icon: UserIcon, end: false },
];

const SECONDARY_SHORTCUTS = [
  { to: '/activity/start', label: 'Outdoor Activity', icon: Activity },
  { to: '/nutrition', label: 'Nutrition Hub', icon: Utensils },
  { to: '/ai/chat', label: 'VitalSync AI Chat', icon: Sparkles },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const { isDark, setThemeMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName = getDisplayName(user);
  const initials = getUserInitials(user);
  const avatarUrl = resolveBackendAssetUrl(user?.avatar_url || user?.image_url || user?.profile_image_url);

  return (
    <div className="min-h-screen flex bg-[var(--vs-bg)] text-[var(--vs-text)]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-[var(--vs-border)] bg-[var(--vs-surface)]">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-[var(--vs-border)]">
          <div className="w-9 h-9 rounded-xl bg-[var(--vs-primary)] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
            VS
          </div>
          <div>
            <p className="font-bold text-base leading-tight">VitalSync</p>
            <p className="text-[11px] text-[var(--vs-text-muted)]">Health & Fitness OS</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--vs-text-muted)]">
            Main Navigation
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]'
                      : 'text-[var(--vs-text-muted)] hover:bg-[var(--vs-surface-alt)] hover:text-[var(--vs-text)]'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--vs-border)]">
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--vs-text-muted)]">
              Quick Modules
            </p>
            {SECONDARY_SHORTCUTS.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]'
                      : 'text-[var(--vs-text-muted)] hover:bg-[var(--vs-surface-alt)] hover:text-[var(--vs-text)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-[var(--vs-border)] space-y-2">
          <div
            onClick={() => navigate('/profile/personal-info')}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--vs-surface-alt)] cursor-pointer"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-9 h-9 rounded-full object-cover border border-[var(--vs-border)]" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[var(--vs-primary)] text-white flex items-center justify-center text-xs font-bold">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{displayName}</p>
              <p className="text-xs text-[var(--vs-text-muted)] truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-6">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-[var(--vs-border)] bg-[var(--vs-surface)]/90 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--vs-border)] hover:bg-[var(--vs-surface-alt)]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[var(--vs-primary)] text-white flex items-center justify-center text-xs font-bold">
                VS
              </div>
              <span className="font-bold text-sm">VitalSync</span>
            </div>
            <div className="hidden sm:block text-xs text-[var(--vs-text-muted)]">
              Welcome back, <span className="font-semibold text-[var(--vs-text)]">{displayName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
              className="p-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] hover:bg-[var(--vs-surface-alt)]"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Carbon Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile/notifications')}
              className="p-2 rounded-xl border border-[var(--vs-border)] bg-[var(--vs-surface)] hover:bg-[var(--vs-surface-alt)]"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/ai/chat')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--vs-primary)] text-white text-xs font-semibold hover:opacity-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask AI
            </button>
          </div>
        </header>

        {/* Route Outlet */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[80vw] bg-[var(--vs-surface)] h-full p-4 flex flex-col border-r border-[var(--vs-border)]">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--vs-border)]">
              <span className="font-bold text-base">VitalSync Navigation</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 py-4 space-y-1 overflow-y-auto">
              {[...NAV_ITEMS, ...SECONDARY_SHORTCUTS].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                        isActive ? 'bg-[var(--vs-mint)] text-[var(--vs-primary)]' : 'text-[var(--vs-text-muted)]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
                navigate('/login');
              }}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-rose-500 bg-rose-500/10"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (5 Tabs Matching Android HomeScreen) */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 border-t border-[var(--vs-border)] bg-[var(--vs-surface)]/95 backdrop-blur-md grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                  isActive ? 'text-[var(--vs-primary)]' : 'text-[var(--vs-text-muted)]'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
