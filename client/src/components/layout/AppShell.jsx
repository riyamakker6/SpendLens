import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Repeat,
  ShieldAlert,
  PieChart,
  BarChart3,
  Sparkles,
  UserCircle,
  Bell,
  Moon,
  Sun,
  Menu,
  X,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Radar,
} from 'lucide-react';
import { BrandLogo } from '../../assets/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useFinance } from '../../hooks/useFinance';
import { authService } from '../../services/authService';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subscriptions', label: 'Subscriptions', icon: Repeat },
  { to: '/optimizer', label: 'Cost Leak Detector', icon: ShieldAlert },
  { to: '/budgets', label: 'Budgets', icon: PieChart },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/ai-detective', label: 'AI Spending Detective', icon: Radar },
];

export function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { effectiveUser, isAuthenticated, isDemo, exitDemoMode, logout, updateUserLocal } = useAuth();
  const { theme, isDark, toggleDarkLight } = useTheme();
  const { notifications } = useFinance();
  const navigate = useNavigate();

  const handleToggleTheme = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    toggleDarkLight();
    if (!isDemo && isAuthenticated) {
      try {
        const updated = await authService.updateProfile({ theme: nextTheme });
        updateUserLocal(updated);
      } catch {
        // Local theme still applied
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleExitDemo = () => {
    exitDemoMode();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-brand-50 text-brand-600 shadow-xs'
        : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
    }`;

  return (
    <div className="min-h-screen bg-surface-bg text-ink flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Link to="/" className="flex items-center">
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-2 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            SpendLens
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={linkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" size={18} />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-line p-3 space-y-1.5">
          <NavLink
            to="/profile"
            className={linkClass}
            onClick={() => setSidebarOpen(false)}
          >
            <UserCircle className="h-4.5 w-4.5 shrink-0" size={18} />
            <span>Profile & Settings</span>
          </NavLink>

          {isDemo ? (
            <button
              type="button"
              onClick={handleExitDemo}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-amber-600 hover:bg-amber-500/10 transition-colors"
            >
              <Sparkles className="h-4.5 w-4.5 shrink-0" size={18} />
              <span>Exit Demo Mode</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="h-4.5 w-4.5 shrink-0" size={18} />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-ink-muted">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span>{isDemo ? 'Interactive Demo Sandbox' : 'Connected to MongoDB Atlas'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2/60 text-ink-2 hover:border-line-dark transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-80 sm:w-96 sl-card shadow-float p-4">
                    <div className="flex items-center justify-between pb-3 border-b border-line">
                      <h3 className="text-sm font-bold text-ink">Alerts & Reminders</h3>
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">
                        {notifications.length} active
                      </span>
                    </div>
                    <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-ink-muted">
                          All caught up! No urgent renewals or budget alerts.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link}
                            onClick={() => setNotifOpen(false)}
                            className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-surface-2 transition-colors"
                          >
                            <div
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                n.type === 'danger'
                                  ? 'bg-rose-500/10 text-rose-600'
                                  : n.type === 'warning'
                                  ? 'bg-amber-500/10 text-amber-600'
                                  : 'bg-emerald-500/10 text-emerald-600'
                              }`}
                            >
                              {n.type === 'danger' ? (
                                <AlertTriangle className="h-3.5 w-3.5" />
                              ) : n.type === 'success' ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <Clock className="h-3.5 w-3.5" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-ink truncate">{n.title}</p>
                              <p className="text-[11px] text-ink-muted truncate">{n.subtitle}</p>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2/60 text-ink-2 hover:border-line-dark transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/50 py-1.5 pl-1.5 pr-3 hover:border-line-dark transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white overflow-hidden">
                {effectiveUser?.avatar ? (
                  <img src={effectiveUser.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  (effectiveUser?.name || 'U')[0].toUpperCase()
                )}
              </div>
              <span className="hidden text-xs font-semibold text-ink md:inline max-w-[120px] truncate">
                {effectiveUser?.name || 'Account'}
              </span>
            </Link>
          </div>
        </header>

        {isDemo && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-medium text-amber-800 dark:text-amber-200 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Demo Mode Active</strong> — Viewing sample subscription data. Sign up or log in to save real data to MongoDB Atlas.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/signup"
                className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
              >
                Create Free Account
              </Link>
              <button
                type="button"
                onClick={handleExitDemo}
                className="rounded-lg border border-amber-600/30 px-2.5 py-1 text-[11px] font-bold hover:bg-amber-500/20"
              >
                Exit Demo
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
