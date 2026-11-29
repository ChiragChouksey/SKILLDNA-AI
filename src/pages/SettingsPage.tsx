import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Lock, LogOut, Save, Shield, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { AppearanceSettings } from '@/components/settings/AppearanceSettings';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch, ApiError, setStoredToken } from '@/services/api';
import type { Profile } from '@/types';

export function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [notifPrefs, setNotifPrefs] = useState(
    user?.notificationPreferences || {
      emailUpdates: true,
      roadmapReminders: true,
      mentorAlerts: true,
    }
  );
  const [privacy, setPrivacy] = useState(
    user?.privacySettings || {
      profileDiscoverable: false,
      shareAnalytics: false,
    }
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const savePreferences = async () => {
    try {
      const updated = await apiFetch<Profile>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          notificationPreferences: notifPrefs,
          privacySettings: privacy,
        }),
      });
      setUser(updated);
      toast.success('Account preferences saved');
    } catch {
      toast.error('Unable to save preferences');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ message: string; token?: string }>('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (res.token) {
        const wasRemembered = Boolean(localStorage.getItem('skilldna_auth_token'));
        setStoredToken(res.token, wasRemembered);
      }
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to update password');
    }
  };

  const handleExportData = async () => {
    try {
      const data = await apiFetch<Record<string, unknown>>('/api/profile/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `skilldna-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Personal data exported as JSON');
    } catch {
      toast.error('Failed to export data');
    }
  };

  const handleDeleteRequest = async () => {
    setDeleting(true);
    try {
      const res = await apiFetch<{ profile: Profile; message: string }>(
        '/api/profile/delete-request',
        { method: 'POST' }
      );
      setUser(res.profile);
      setConfirmDeleteOpen(false);
      toast.success(res.message);
    } catch {
      toast.error('Failed to submit account deletion request');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Account Settings
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Manage appearance, notifications, privacy controls, security, and data portability.
          </p>
        </div>

        {/* Appearance & Theme Customization */}
        <AppearanceSettings />

        {/* Notifications & Privacy */}
        <section className="glass-card p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--accent-secondary)]" /> Notification & Privacy Preferences
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase text-[var(--text-muted)]">Notifications</p>
              {(
                [
                  ['emailUpdates', 'Career intelligence updates'],
                  ['roadmapReminders', 'Learning roadmap reminders'],
                  ['mentorAlerts', 'Mentorship request updates'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifPrefs[key]}
                    onChange={(e) =>
                      setNotifPrefs((p) => ({ ...p, [key]: e.target.checked }))
                    }
                    className="rounded border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent-primary)]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase text-[var(--text-muted)]">Privacy</p>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacy.profileDiscoverable}
                  onChange={(e) =>
                    setPrivacy((p) => ({ ...p, profileDiscoverable: e.target.checked }))
                  }
                  className="rounded border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent-primary)]"
                />
                <span>Allow mentors to view my summary profile</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacy.shareAnalytics}
                  onChange={(e) =>
                    setPrivacy((p) => ({ ...p, shareAnalytics: e.target.checked }))
                  }
                  className="rounded border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent-primary)]"
                />
                <span>Contribute anonymized skill counts to improve recommendations</span>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button type="button" onClick={savePreferences} className="btn-primary text-xs">
              <Save className="w-4 h-4" /> Save Preferences
            </button>
          </div>
        </section>

        {/* Password Management */}
        <form onSubmit={handlePasswordChange} className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Lock className="w-5 h-5 text-[var(--accent-secondary)]" /> Password Management
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">Current Password</label>
              <input
                type="password"
                required
                className="input-field"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">
                New Password (8+ chars, Aa1)
              </label>
              <input
                type="password"
                required
                className="input-field"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn-secondary text-xs">
            Update Password
          </button>
        </form>

        {/* Data Export & Account Deletion */}
        <section className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Data Portability & Account Control</h2>
          {user?.deletionRequestedAt && (
            <div className="rounded-xl bg-[var(--warning-soft)] border border-[var(--warning-border)] p-3 text-xs text-[var(--warning)]">
              Account deletion request recorded on{' '}
              {new Date(user.deletionRequestedAt).toLocaleString()}.
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleExportData} className="btn-secondary text-xs">
              <Download className="w-4 h-4" /> Export My Data (JSON)
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger-border)] text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] transition"
            >
              <Trash2 className="w-4 h-4" /> Request Account Deletion
            </button>
            <button type="button" onClick={handleLogout} className="btn-ghost text-xs ml-auto">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Request Account Deletion?"
        description="This submits an account deletion request and marks your profile as non-discoverable. Export your resume or JSON data first if needed."
        confirmLabel="Confirm Deletion Request"
        isLoading={deleting}
        onConfirm={handleDeleteRequest}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </DashboardLayout>
  );
}
