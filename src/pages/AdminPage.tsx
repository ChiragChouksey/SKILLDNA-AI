import { useEffect, useState } from 'react';
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Flag,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch, ApiError } from '@/services/api';
import type { Mentor, Opportunity, OpportunityCategory } from '@/types';

interface AdminOverview {
  stats: {
    totalUsers: number;
    totalOpportunities: number;
    pendingMentors: number;
    openReports: number;
  };
  users: Array<{
    id: string;
    fullName: string;
    email: string;
    role: string;
    yearsOfExperience: number;
    deletionRequestedAt: string | null;
  }>;
  opportunities: Opportunity[];
  mentors: Mentor[];
  reports: Array<{
    id: string;
    targetType: string;
    targetId: string;
    reason: string;
    status: string;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail?: string;
    action: string;
    resourceType: string;
    createdAt: string;
  }>;
}

export function AdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [oppTitle, setOppTitle] = useState('');
  const [oppOrg, setOppOrg] = useState('');
  const [oppCategory, setOppCategory] = useState<OpportunityCategory>('Training');
  const [oppLocation, setOppLocation] = useState('Online');
  const [oppSummary, setOppSummary] = useState('');
  const [deleteOppId, setDeleteOppId] = useState<string | null>(null);

  const loadOverview = async () => {
    try {
      const res = await apiFetch<AdminOverview>('/api/admin/overview');
      setData(res);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Admin access failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleCreateOpp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/opportunities', {
        method: 'POST',
        body: JSON.stringify({
          title: oppTitle,
          organization: oppOrg,
          category: oppCategory,
          careerRelevance: ['Operations Coordinator'],
          location: oppLocation,
          summary: oppSummary,
        }),
      });
      setOppTitle('');
      setOppOrg('');
      setOppSummary('');
      toast.success('Opportunity added');
      loadOverview();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to create opportunity');
    }
  };

  const handleDeleteOpp = async () => {
    if (!deleteOppId) return;
    try {
      await apiFetch(`/api/admin/opportunities/${deleteOppId}`, { method: 'DELETE' });
      setDeleteOppId(null);
      toast.success('Opportunity removed');
      loadOverview();
    } catch {
      toast.error('Unable to delete opportunity');
    }
  };

  const handleVerifyMentor = async (
    id: string,
    verificationStatus: 'verified' | 'rejected'
  ) => {
    try {
      await apiFetch(`/api/admin/mentors/${id}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ verificationStatus }),
      });
      toast.success(`Mentor marked ${verificationStatus}`);
      loadOverview();
    } catch {
      toast.error('Unable to update mentor verification');
    }
  };

  const handleResolveReport = async (id: string, status: 'resolved' | 'dismissed') => {
    try {
      await apiFetch(`/api/admin/reports/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, resolutionNote: `Marked ${status} by admin.` }),
      });
      toast.success(`Report ${status}`);
      loadOverview();
    } catch {
      toast.error('Failed to update report');
    }
  };

  if (loading || !data) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={4} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex items-center gap-3">
        <ShieldAlert className="w-7 h-7 text-[var(--accent-secondary)]" />
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Admin Console</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Role-protected operations, mentor verification, opportunity management, and audit logs.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: data.stats.totalUsers, icon: Users },
          { label: 'Opportunities', value: data.stats.totalOpportunities, icon: Briefcase },
          { label: 'Pending Mentors', value: data.stats.pendingMentors, icon: ShieldAlert },
          { label: 'Open Reports', value: data.stats.openReports, icon: Flag },
        ].map((st) => {
          const Icon = st.icon;
          return (
            <div key={st.label} className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>{st.label}</span>
                <Icon className="w-4 h-4 text-[var(--accent-secondary)]" />
              </div>
              <p className="font-display text-2xl font-bold mt-2">{st.value}</p>
            </div>
          );
        })}
      </div>

      {/* Users & Mentors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">User Overview</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {data.users.map((u) => (
              <div
                key={u.id}
                className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">{u.fullName}</p>
                  <p className="text-[var(--text-muted)]">{u.email}</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-secondary)] uppercase">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Mentor Verification Workflow</h2>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {data.mentors.map((m) => (
              <div
                key={m.id}
                className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--text-primary)] truncate">{m.fullName}</p>
                  <p className="text-[var(--text-muted)] capitalize">Status: {m.verificationStatus}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleVerifyMentor(m.id, 'verified')}
                    className="p-1.5 rounded-lg bg-[var(--success-soft)] text-[var(--success)]"
                    title="Approve Mentor"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyMentor(m.id, 'rejected')}
                    className="p-1.5 rounded-lg bg-[var(--danger-soft)] text-[var(--danger)]"
                    title="Reject Mentor"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Opportunity Management */}
      <section className="glass-card p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold">Opportunity Management</h2>
        <form onSubmit={handleCreateOpp} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            required
            className="input-field"
            placeholder="Opportunity Title"
            value={oppTitle}
            onChange={(e) => setOppTitle(e.target.value)}
          />
          <input
            required
            className="input-field"
            placeholder="Organization"
            value={oppOrg}
            onChange={(e) => setOppOrg(e.target.value)}
          />
          <select
            className="input-field"
            value={oppCategory}
            onChange={(e) => setOppCategory(e.target.value as OpportunityCategory)}
          >
            {['Employment', 'Apprenticeships', 'Training', 'Certifications', 'Reskilling'].map(
              (c) => (
                <option key={c} value={c} className="bg-[var(--bg-secondary)]">
                  {c}
                </option>
              )
            )}
          </select>
          <input
            required
            className="input-field"
            placeholder="Location"
            value={oppLocation}
            onChange={(e) => setOppLocation(e.target.value)}
          />
          <button type="submit" className="btn-primary text-xs">
            <Plus className="w-4 h-4" /> Add Listing
          </button>
          <input
            required
            minLength={10}
            className="input-field md:col-span-5"
            placeholder="Summary description (min 10 chars)"
            value={oppSummary}
            onChange={(e) => setOppSummary(e.target.value)}
          />
        </form>

        <div className="space-y-2">
          {data.opportunities.map((o) => (
            <div
              key={o.id}
              className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-semibold text-[var(--text-primary)]">{o.title}</p>
                <p className="text-[var(--text-muted)]">
                  {o.organization} • {o.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteOppId(o.id)}
                className="text-[var(--danger)] p-1.5 hover:bg-[var(--danger-soft)] rounded-lg"
                aria-label={`Delete ${o.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Reports & Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Reported Content</h2>
          <div className="space-y-2.5">
            {data.reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="text-[var(--text-primary)]">{rep.reason}</p>
                  <p className="text-[var(--text-muted)] capitalize mt-0.5">
                    {rep.targetType} • Status: {rep.status}
                  </p>
                </div>
                {rep.status === 'open' && (
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(rep.id, 'resolved')}
                      className="px-2.5 py-1 rounded bg-[var(--success-soft)] text-[var(--success)]"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(rep.id, 'dismissed')}
                      className="px-2.5 py-1 rounded bg-[var(--bg-hover-strong)] text-[var(--text-muted)]"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-[var(--accent-secondary)]" /> Platform Activity & Audit Logs
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {data.auditLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 text-xs flex items-center justify-between"
              >
                <div>
                  <p className="font-mono text-[var(--accent-secondary)]">{log.action}</p>
                  <p className="text-[var(--text-muted)]">{log.actorEmail || 'System'}</p>
                </div>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteOppId)}
        title="Delete Opportunity Listing?"
        description="This permanently removes the listing from the platform catalog."
        confirmLabel="Delete"
        onConfirm={handleDeleteOpp}
        onCancel={() => setDeleteOppId(null)}
      />
    </DashboardLayout>
  );
}
