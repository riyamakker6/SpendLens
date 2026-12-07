import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Trash2, Check, Lock, Palette, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useFinance } from '../hooks/useFinance';
import { authService } from '../services/authService';
import { THEMES } from '../utils/constants';
import { getSubscriptionTotals } from '../utils/financeCalculations';
import { formatMoney } from '../utils/formatters';

export function ProfilePage() {
  const { effectiveUser, isDemo, updateUserLocal } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const { subscriptions, overallBudget } = useFinance();

  const [name, setName] = useState(effectiveUser?.name || '');
  const [email, setEmail] = useState(effectiveUser?.email || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setName(effectiveUser?.name || '');
    setEmail(effectiveUser?.email || '');
  }, [effectiveUser]);

  const subTotals = getSubscriptionTotals(subscriptions);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (isDemo) return;
    setSavingProfile(true);
    try {
      const updated = await authService.updateProfile({ name: name.trim(), email: email.trim() });
      updateUserLocal(updated);
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.message || 'Could not update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (isDemo) return;
    setSavingPassword(true);
    try {
      await authService.updatePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully');
    } catch (err) {
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || isDemo) return;
    if (file.size > 1.5 * 1024 * 1024) {
      showToast('Please choose an image smaller than 1.5MB', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const updated = await authService.updateProfile({ avatar: ev.target.result });
        updateUserLocal(updated);
        showToast('Profile avatar updated!');
      } catch (err) {
        showToast(err.message || 'Could not upload avatar', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = async () => {
    if (isDemo) return;
    try {
      const updated = await authService.updateProfile({ avatar: '' });
      updateUserLocal(updated);
      showToast('Profile photo removed');
    } catch (err) {
      showToast(err.message || 'Could not remove photo', 'error');
    }
  };

  const handleSelectTheme = async (themeId) => {
    setTheme(themeId);
    showToast(`Applied ${THEMES.find((t) => t.id === themeId)?.name || themeId} theme`);
    if (!isDemo) {
      try {
        const updated = await authService.updateProfile({ theme: themeId });
        updateUserLocal(updated);
      } catch {
        // local theme still applied
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
          Account & Settings
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage your personal profile, customize your theme, and review your subscription summary.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="sl-card p-6 text-center">
            <div className="relative mx-auto h-24 w-24">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-brand-100 bg-brand-50 text-3xl font-extrabold text-brand-600">
                {effectiveUser?.avatar ? (
                  <img src={effectiveUser.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  (effectiveUser?.name || 'U')[0].toUpperCase()
                )}
              </div>
              {!isDemo && (
                <label
                  htmlFor="avatarInput"
                  className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-surface bg-brand-600 text-white shadow-sm hover:opacity-90"
                  title="Upload photo"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <input
                    id="avatarInput"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </label>
              )}
            </div>

            <h2 className="mt-4 text-lg font-bold text-ink">{effectiveUser?.name || 'User'}</h2>
            <p className="text-xs text-ink-muted">{effectiveUser?.email || '—'}</p>

            {effectiveUser?.avatar && !isDemo && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove Photo
              </button>
            )}
          </div>

          <div className="sl-card p-6">
            <h3 className="text-base font-bold text-ink">Account Details</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              {isDemo
                ? 'Read-only in Demo Mode.'
                : 'Updates persist to your MongoDB Atlas user account.'}
            </p>

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-2">Full Name</label>
                <input
                  type="text"
                  required
                  disabled={isDemo}
                  className="sl-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-2">Email Address</label>
                <input
                  type="email"
                  required
                  disabled={isDemo}
                  className="sl-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={isDemo || savingProfile}
                className="sl-btn-primary w-full"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          {!isDemo && (
            <div className="sl-card p-6">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-brand-600" />
                <h3 className="text-base font-bold text-ink">Change Password</h3>
              </div>
              <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                <input
                  type="password"
                  required
                  placeholder="Current password"
                  className="sl-input"
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="New password (min. 6 chars)"
                  className="sl-input"
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords((p) => ({ ...p, newPassword: e.target.value }))
                  }
                />
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="sl-btn-secondary w-full"
                >
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="sl-card p-6">
            <h3 className="text-base font-bold text-ink">Subscription Summary</h3>
            <p className="text-xs text-ink-muted">Overview of your current account data</p>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                <span className="text-[11px] font-semibold text-ink-muted">Total Tracked</span>
                <div className="mt-1 text-xl font-extrabold text-ink">{subTotals.totalCount}</div>
              </div>
              <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                <span className="text-[11px] font-semibold text-ink-muted">Active</span>
                <div className="mt-1 text-xl font-extrabold text-ink">{subTotals.activeCount}</div>
              </div>
              <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                <span className="text-[11px] font-semibold text-ink-muted">Monthly Spend</span>
                <div className="mt-1 text-xl font-extrabold text-ink">
                  {formatMoney(subTotals.monthly)}
                </div>
              </div>
              <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
                <span className="text-[11px] font-semibold text-ink-muted">Monthly Budget</span>
                <div className="mt-1 text-xl font-extrabold text-ink">
                  {formatMoney(overallBudget)}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link to="/dashboard" className="sl-btn-secondary">
                View Dashboard
              </Link>
              <Link to="/subscriptions" className="sl-btn-primary">
                Manage Subscriptions
              </Link>
            </div>
          </div>

          <div className="sl-card p-6">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-brand-600" />
              <div>
                <h3 className="text-base font-bold text-ink">Customize Your Theme</h3>
                <p className="text-xs text-ink-muted">
                  Choose between Clean Light, Midnight Dark, or signature SpendLens palettes.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {THEMES.map((t) => {
                const selected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTheme(t.id)}
                    className={`relative overflow-hidden rounded-xl border text-left transition-all hover:-translate-y-0.5 ${
                      selected
                        ? 'border-brand-600 ring-2 ring-brand-500/30'
                        : 'border-line hover:border-line-dark'
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <div
                      className="flex h-14 items-center justify-center text-2xl"
                      style={{ background: t.bg }}
                    >
                      {t.icon}
                    </div>
                    <div className="bg-surface px-2.5 py-2 text-center text-xs font-bold text-ink truncate">
                      {t.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
