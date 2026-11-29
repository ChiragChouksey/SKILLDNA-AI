import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Dna,
  FileText,
  Info,
  Star,
  Target,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';

interface TransitionPhase {
  id: string;
  number: number;
  title: string;
  description: string;
  status: 'completed' | 'active' | 'pending';
  actions: Array<{
    label: string;
    to: string;
    done: boolean;
  }>;
}

interface TransitionBridgeData {
  currentPhase: number;
  overallProgress: number;
  phases: TransitionPhase[];
  nextAction: { label: string; to: string };
  isDemoMode: boolean;
}

const PHASE_ICONS = [Dna, Compass, Target, BookOpen, FileText, Users];

function PhaseIcon({ phase }: { phase: TransitionPhase }) {
  const Icon = PHASE_ICONS[(phase.number - 1) % PHASE_ICONS.length];
  return (
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
      style={{
        background:
          phase.status === 'completed'
            ? 'rgba(34,197,94,0.15)'
            : phase.status === 'active'
            ? 'var(--accent-soft)'
            : 'var(--bg-secondary)',
        border: `1px solid ${
          phase.status === 'completed'
            ? 'rgba(34,197,94,0.30)'
            : phase.status === 'active'
            ? 'color-mix(in srgb, var(--accent-primary) 40%, transparent)'
            : 'var(--border-color)'
        }`,
      }}
    >
      <Icon
        className="w-5 h-5"
        style={{
          color:
            phase.status === 'completed'
              ? 'var(--success)'
              : phase.status === 'active'
              ? 'var(--accent-secondary)'
              : 'var(--text-muted)',
        }}
      />
    </div>
  );
}

export function TransitionBridgePage() {
  const [data, setData] = useState<TransitionBridgeData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await apiFetch<TransitionBridgeData>('/api/transition-bridge');
      setData(res);
    } catch {
      toast.error('Failed to load Transition Bridge');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <DashboardLayout><LoadingSkeleton rows={5} /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
              SkillDNA Transition Bridge
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Your Military-to-Civilian Journey
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Military Experience → Transferable Skills → Civilian Skill Equivalents → Career Readiness → Transition Plan
          </p>
        </div>

        {data?.isDemoMode && (
          <div
            className="rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs"
            style={{
              background: 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
              border: '1px solid color-mix(in srgb, var(--accent-primary) 30%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            <Info className="w-4 h-4 shrink-0" />
            <span>Showing illustrative demo progress for the veteran profile <strong>Alex Morgan</strong>. Your actual progress will reflect your profile actions.</span>
          </div>
        )}

        {data && (
          <>
            {/* Overall Progress */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                    Overall Transition Progress
                  </p>
                  <p className="font-display text-lg font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                    Phase {data.currentPhase} of {data.phases.length}: {data.phases[data.currentPhase - 1]?.title}
                  </p>
                </div>
                <span className="font-mono text-3xl font-bold" style={{ color: 'var(--accent-secondary)' }}>
                  {data.overallProgress}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full" style={{ background: 'var(--border-color)' }}>
                <div
                  className="h-full rounded-full progress-bar-fill transition-all duration-500"
                  style={{ width: `${data.overallProgress}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {data.phases.filter((p) => p.status === 'completed').length} of {data.phases.length} phases complete
                </p>
                <Link to={data.nextAction.to} className="btn-primary text-xs px-4 py-2">
                  {data.nextAction.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Phases */}
            <div className="space-y-4">
              {data.phases.map((phase, idx) => (
                <div
                  key={phase.id}
                  className="glass-card p-5 space-y-4"
                  style={{
                    borderColor:
                      phase.status === 'active'
                        ? 'color-mix(in srgb, var(--accent-primary) 50%, transparent)'
                        : phase.status === 'completed'
                        ? 'rgba(34,197,94,0.30)'
                        : 'var(--border-color)',
                  }}
                >
                  <div className="flex items-start gap-4">
                    {/* Phase number + connector */}
                    <div className="flex flex-col items-center">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2"
                        style={{
                          background:
                            phase.status === 'completed'
                              ? 'rgba(34,197,94,0.15)'
                              : phase.status === 'active'
                              ? 'var(--accent-soft)'
                              : 'var(--bg-secondary)',
                          borderColor:
                            phase.status === 'completed'
                              ? 'var(--success)'
                              : phase.status === 'active'
                              ? 'var(--accent-primary)'
                              : 'var(--border-color)',
                          color:
                            phase.status === 'completed'
                              ? 'var(--success)'
                              : phase.status === 'active'
                              ? 'var(--accent-secondary)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {phase.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : phase.number}
                      </div>
                      {idx < data.phases.length - 1 && (
                        <div
                          className="w-0.5 h-6 mt-1"
                          style={{
                            background:
                              phase.status === 'completed' ? 'var(--success)' : 'var(--border-color)',
                          }}
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <PhaseIcon phase={phase} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className="text-xs font-semibold uppercase tracking-wider"
                                style={{
                                  color:
                                    phase.status === 'completed'
                                      ? 'var(--success)'
                                      : phase.status === 'active'
                                      ? 'var(--accent-secondary)'
                                      : 'var(--text-muted)',
                                }}
                              >
                                Phase {phase.number}
                              </span>
                              {phase.status === 'active' && (
                                <span
                                  className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                                  style={{ background: 'var(--accent-soft)', color: 'var(--accent-secondary)' }}
                                >
                                  Current
                                </span>
                              )}
                            </div>
                            <h3 className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                              {phase.title}
                            </h3>
                          </div>
                        </div>
                        {phase.status === 'completed' && (
                          <Star className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} />
                        )}
                      </div>

                      <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>{phase.description}</p>

                      {/* Actions */}
                      {phase.actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {phase.actions.map((action) => (
                            <Link
                              key={action.label}
                              to={action.to}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition"
                              style={{
                                background: action.done
                                  ? 'rgba(34,197,94,0.10)'
                                  : 'color-mix(in srgb, var(--accent-primary) 10%, transparent)',
                                borderColor: action.done
                                  ? 'rgba(34,197,94,0.30)'
                                  : 'color-mix(in srgb, var(--accent-primary) 30%, transparent)',
                                color: action.done ? 'var(--success)' : 'var(--accent-secondary)',
                              }}
                            >
                              {action.done ? <CheckCircle2 className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                              {action.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Journey Map */}
            <div
              className="glass-card p-6"
              style={{ borderColor: 'color-mix(in srgb, var(--accent-primary) 20%, transparent)' }}
            >
              <h2 className="font-display text-base font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                Complete Transition Pathway
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                {[
                  'Profile Setup',
                  'Experience Intake',
                  'SkillDNA Analysis',
                  'Skill Translation',
                  'Career Exploration',
                  'Career Comparison',
                  'Skill Gap Analysis',
                  'Learning Roadmap',
                  'Resume Building',
                  'Mentorship',
                ].map((step, i, arr) => (
                  <Fragment key={step}>
                    <span style={{ color: 'var(--text-primary)' }}>{step}</span>
                    {i < arr.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                    )}
                  </Fragment>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
