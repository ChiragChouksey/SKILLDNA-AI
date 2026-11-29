import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  GraduationCap,
  RotateCcw,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';
import type { CareerMatch, LearningRoadmap, RoadmapItemStatus } from '@/types';

const TRANSITION_PHASES = [
  { phase: 'Phase 1', title: 'Understand Existing Skills', to: '/skilldna', action: 'Review SkillDNA' },
  { phase: 'Phase 2', title: 'Select Target Career', to: '/career-match', action: 'Explore Careers' },
  { phase: 'Phase 3', title: 'Identify Skill Gaps', to: '/skill-gap', action: 'Run Gap Analysis' },
  { phase: 'Phase 4', title: 'Build Missing Skills', to: '/learning-roadmap', action: 'Complete Milestones' },
  { phase: 'Phase 5', title: 'Prepare Resume & Portfolio', to: '/resume-builder', action: 'Build Resume' },
  { phase: 'Phase 6', title: 'Explore Mentorship & Opportunities', to: '/mentorship', action: 'Connect & Apply' },
];

export function LearningRoadmapPage() {
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(null);
  const [careers, setCareers] = useState<CareerMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingCareer, setUpdatingCareer] = useState(false);
  const [filterUnfinished, setFilterUnfinished] = useState(false);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const loadRoadmap = async () => {
    try {
      const [data, careerList] = await Promise.all([
        apiFetch<LearningRoadmap | null>('/api/roadmap'),
        apiFetch<CareerMatch[]>('/api/careers').catch(() => [] as CareerMatch[]),
      ]);
      setRoadmap(data);
      setCareers(careerList);
      if (data) {
        const map: Record<string, string> = {};
        for (const item of data.items) map[item.id] = item.notes;
        setNotesDraft(map);
      }
    } catch {
      toast.error('Failed to load learning roadmap');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, []);

  const handleChangeTargetCareer = async (careerTitle: string) => {
    if (!careerTitle || careerTitle === roadmap?.careerTitle) return;
    setUpdatingCareer(true);
    try {
      const match = careers.find((c) => c.jobTitle === careerTitle);
      if (match) {
        await apiFetch(`/api/careers/${match.id}/prefer`, { method: 'POST' }).catch(() => {});
      }
      const updated = await apiFetch<LearningRoadmap>('/api/roadmap', {
        method: 'POST',
        body: JSON.stringify({ careerTitle }),
      });
      setRoadmap(updated);
      const map: Record<string, string> = {};
      for (const item of updated.items) map[item.id] = item.notes;
      setNotesDraft(map);
      toast.success(`Transition roadmap updated for "${careerTitle}"`);
    } catch {
      toast.error('Failed to update target career');
    } finally {
      setUpdatingCareer(false);
    }
  };

  const updateItem = async (
    itemId: string,
    payload: { status?: RoadmapItemStatus; progressPercent?: number; notes?: string }
  ) => {
    try {
      const updated = await apiFetch<LearningRoadmap>(`/api/roadmap/items/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setRoadmap(updated);
      toast.success('Roadmap progress saved');
    } catch {
      toast.error('Could not update task');
    }
  };

  const handleResetIncomplete = async () => {
    setResetting(true);
    try {
      const updated = await apiFetch<LearningRoadmap>('/api/roadmap/reset-incomplete', {
        method: 'POST',
      });
      setRoadmap(updated);
      const map: Record<string, string> = {};
      for (const item of updated.items) map[item.id] = item.notes;
      setNotesDraft(map);
      setConfirmResetOpen(false);
      toast.success('Incomplete roadmap tasks reset');
    } catch {
      toast.error('Failed to reset tasks');
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={3} />
      </DashboardLayout>
    );
  }

  const items = roadmap?.items || [];
  const displayedItems = filterUnfinished ? items.filter((i) => i.status !== 'completed') : items;
  const overallProgress =
    items.length > 0
      ? Math.round(items.reduce((sum, i) => sum + i.progressPercent, 0) / items.length)
      : 0;
  const completedCount = items.filter((i) => i.status === 'completed').length;

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Personalized Transition Roadmap
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {roadmap ? roadmap.title : 'Structured 6-phase transition plan tailored to your career goals.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {roadmap && (
            <>
              <button
                type="button"
                onClick={() => setFilterUnfinished((p) => !p)}
                className="btn-secondary text-xs"
              >
                {filterUnfinished ? 'Show All Tasks' : `Unfinished Tasks (${items.length - completedCount})`}
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="btn-secondary text-xs"
              >
                <RotateCcw className="w-4 h-4" /> Reset Incomplete Tasks
              </button>
            </>
          )}
        </div>
      </div>

      {/* 6-Phase Transition Plan Overview */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
            6-Phase Transition Plan
          </h2>
          <Link to="/transition-bridge" className="text-xs hover:underline flex items-center gap-1" style={{ color: 'var(--accent-secondary)' }}>
            Full Transition Bridge <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TRANSITION_PHASES.map((p) => (
            <Link
              key={p.phase}
              to={p.to}
              className="rounded-xl p-3 border transition hover:border-[var(--accent-primary)]"
              style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
            >
              <p className="text-[11px] font-semibold" style={{ color: 'var(--accent-secondary)' }}>{p.phase}</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>{p.title}</p>
              <p className="text-[11px] mt-1 flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                {p.action} <ArrowRight className="w-3 h-3" />
              </p>
            </Link>
          ))}
        </div>
      </div>

      {!roadmap ? (
        <EmptyState
          icon={GraduationCap}
          title="No Learning Roadmap Yet"
          description="Run Skill Gap Analysis for a target career path to generate your personalized learning plan."
          actionLabel="Go to Skill Gap Analysis"
          actionTo="/skill-gap"
        />
      ) : (
        <div className="space-y-6">
          {/* Progress Tracker & Target Career Switcher */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                  Target Career: {roadmap.careerTitle}
                </p>
                <h2 className="font-display text-lg font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {completedCount} of {items.length} milestones completed
                </h2>
              </div>
              <div className="flex items-center gap-4">
                {careers.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                    <select
                      aria-label="Update target career"
                      value={roadmap.careerTitle}
                      disabled={updatingCareer}
                      onChange={(e) => handleChangeTargetCareer(e.target.value)}
                      className="input-field py-1.5 px-3 text-xs w-auto"
                    >
                      {!careers.some((c) => c.jobTitle === roadmap.careerTitle) && (
                        <option value={roadmap.careerTitle}>{roadmap.careerTitle}</option>
                      )}
                      {careers.map((c) => (
                        <option key={c.id} value={c.jobTitle}>
                          {c.jobTitle} ({c.matchScore}% Fit)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <span className="font-mono text-2xl font-bold text-[var(--success)]">
                  {overallProgress}%
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-hover-strong)] overflow-hidden">
              <div
                className="h-full progress-bar-fill transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          {/* Items */}
          <div className="space-y-4">
            {displayedItems.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  All tasks in your current roadmap are completed!
                </p>
              </div>
            ) : displayedItems.map((item) => (
              <div key={item.id} className="glass-card p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          item.status === 'completed'
                            ? 'bg-[var(--success-soft)] text-[var(--success)]'
                            : item.status === 'in_progress'
                              ? 'bg-[var(--accent-soft)] text-[var(--accent-secondary)]'
                              : 'bg-[var(--bg-hover-strong)] text-[var(--text-muted)]'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                        <Clock className="w-3.5 h-3.5" /> {item.estimatedDuration}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {item.skillToLearn}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">{item.learningObjective}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      <strong>Suggested Activity:</strong> {item.suggestedActivity}
                    </p>
                    {item.resourceUrl && item.resourceLabel && (
                      <a
                        href={item.resourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[var(--accent-secondary)] hover:underline pt-1"
                      >
                        {item.resourceLabel} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, {
                          status: item.status === 'completed' ? 'in_progress' : 'completed',
                          progressPercent: item.status === 'completed' ? 50 : 100,
                        })
                      }
                      className={
                        item.status === 'completed'
                          ? 'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--success-soft)] border border-[var(--success-border)] text-xs font-semibold text-[var(--success)]'
                          : 'btn-primary px-4 py-2 text-xs'
                      }
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {item.status === 'completed' ? 'Completed' : 'Mark Completed'}
                    </button>

                    <div className="flex items-center gap-2">
                      <label htmlFor={`prog-${item.id}`} className="text-xs text-[var(--text-muted)]">
                        Progress:
                      </label>
                      <select
                        id={`prog-${item.id}`}
                        value={item.progressPercent}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          updateItem(item.id, {
                            progressPercent: val,
                            status:
                              val === 100
                                ? 'completed'
                                : val > 0
                                  ? 'in_progress'
                                  : 'not_started',
                          });
                        }}
                        className="rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                      >
                        {[0, 25, 50, 75, 100].map((pct) => (
                          <option key={pct} value={pct}>
                            {pct}%
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="pt-3 border-t border-[var(--border-color)] flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={notesDraft[item.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Add personal study notes or milestone links..."
                    className="input-field py-2 text-xs"
                    aria-label={`Notes for ${item.skillToLearn}`}
                  />
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, { notes: notesDraft[item.id] ?? '' })}
                    className="btn-secondary px-3.5 py-2 text-xs shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Note
                  </button>
                </div>
              </div>
            ))}{/* end items */}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Incomplete Roadmap Tasks?"
        description="This will reset progress and notes on all tasks that are not marked completed. Completed tasks will be preserved."
        confirmLabel="Reset Incomplete Tasks"
        variant="danger"
        isLoading={resetting}
        onConfirm={handleResetIncomplete}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </DashboardLayout>
  );
}
