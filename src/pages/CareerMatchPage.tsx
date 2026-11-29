import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Compass,
  Info,
  RefreshCw,
  Scale,
  Star,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';
import type { AIResponseMeta, CareerMatch } from '@/types';

function getCareerExplainability(career: CareerMatch) {
  const title = career.jobTitle;
  const cat = career.category;
  const lower = `${title} ${cat}`.toLowerCase();

  let industries = ['Business Operations', 'Enterprise Services', 'Public Sector', 'Consulting'];
  let entryRoles = [`Junior ${title}`, `${cat.split('&')[0].trim()} Specialist`, `Associate ${title}`];
  let responsibilities = [
    `Coordinate day-to-day ${cat.toLowerCase()} workflows and cross-team handoffs`,
    `Track operational readiness, schedules, and resource allocation`,
    `Document standard procedures and report progress to stakeholders`,
  ];

  if (lower.includes('logistic') || lower.includes('supply')) {
    industries = ['Supply Chain & Freight', 'Manufacturing', 'E-Commerce & Retail', 'Healthcare Distribution'];
    entryRoles = ['Logistics Specialist', 'Supply Chain Analyst', 'Inventory Control Coordinator', 'Fleet Operations Associate'];
    responsibilities = [
      'Coordinate inbound/outbound shipments and vendor schedules',
      'Monitor inventory accuracy, asset readiness, and stock replenishment',
      'Identify bottlenecks in distribution workflows and document improvements',
    ];
  } else if (lower.includes('project')) {
    industries = ['Technology & SaaS', 'Construction & Engineering', 'Financial Services', 'Professional Services'];
    entryRoles = ['Junior Project Coordinator', 'PMO Analyst', 'Associate Project Manager', 'Scrum Support Coordinator'];
    responsibilities = [
      'Maintain project timelines, action logs, and milestone tracking',
      'Coordinate status meetings and cross-functional stakeholder updates',
      'Identify delivery risks early and support mitigation planning',
    ];
  } else if (lower.includes('it') || lower.includes('system') || lower.includes('tech') || lower.includes('cyber')) {
    industries = ['Information Technology', 'Telecommunications', 'Managed Security Services', 'Defense & GovTech'];
    entryRoles = ['IT Operations Analyst', 'Systems Support Specialist', 'NOC / Help Desk Lead', 'Junior Infrastructure Coordinator'];
    responsibilities = [
      'Monitor system availability, troubleshoot incidents, and escalate issues',
      'Maintain technical runbooks, SOPs, and asset configuration logs',
      'Support team onboarding and technical compliance checks',
    ];
  } else if (lower.includes('train') || lower.includes('hr') || lower.includes('people')) {
    industries = ['Corporate Learning & Development', 'Human Resources', 'Higher Education', 'Workforce Non-Profits'];
    entryRoles = ['Training Coordinator', 'L&D Specialist', 'Onboarding Coordinator', 'HR Operations Associate'];
    responsibilities = [
      'Schedule and facilitate structured onboarding and skills training',
      'Track completion records, certifications, and competency progress',
      'Partner with team leads to identify training needs and update materials',
    ];
  }

  const demonstrateTips = career.relevantSkills.slice(0, 3).map(
    (sk) => `Share a non-sensitive example where you applied ${sk} to coordinate people, timelines, or resources.`
  );

  return {
    industries,
    entryRoles,
    responsibilities,
    demonstrateTips:
      demonstrateTips.length > 0
        ? demonstrateTips
        : ['Describe structured team coordination, scheduling, or process execution examples in civilian terms.'],
  };
}

export function CareerMatchPage() {
  const [matches, setMatches] = useState<CareerMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [detailCareer, setDetailCareer] = useState<CareerMatch | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const loadMatches = async () => {
    try {
      const data = await apiFetch<CareerMatch[]>('/api/careers');
      setMatches(data);
    } catch {
      toast.error('Failed to load career paths');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const handleRegenerate = async () => {
    setRefreshing(true);
    try {
      const res = await apiFetch<{ matches: CareerMatch[]; meta: AIResponseMeta }>(
        '/api/ai/career-match',
        { method: 'POST', body: JSON.stringify({}) }
      );
      setMatches(res.matches);
      toast.success('Updated career path suggestions from your verified SkillDNA');
    } catch {
      toast.error('Unable to refresh recommendations');
    } finally {
      setRefreshing(false);
    }
  };

  const handleToggleSave = async (id: string) => {
    try {
      const updated = await apiFetch<CareerMatch>(`/api/careers/${id}/save`, { method: 'POST' });
      setMatches((prev) => prev.map((m) => (m.id === id ? updated : m)));
      toast.success(updated.isSaved ? 'Career path saved' : 'Removed from saved paths');
    } catch {
      toast.error('Failed to update saved career path');
    }
  };

  const handleSelectPreferred = async (id: string) => {
    try {
      const updated = await apiFetch<CareerMatch>(`/api/careers/${id}/prefer`, {
        method: 'POST',
      });
      setMatches((prev) =>
        prev.map((m) => ({ ...m, isPreferred: m.id === updated.id }))
      );
      toast.success(`Selected "${updated.jobTitle}" as your preferred transition target`);
    } catch {
      toast.error('Failed to set preferred career');
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.error('Select up to 3 career paths to compare');
        return prev;
      }
      return [...prev, id];
    });
  };

  const comparedCareers = matches.filter((m) => compareIds.includes(m.id));

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={3} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Career Intelligence Engine
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Suggested civilian job families aligned with your SkillDNA profile and interests.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {compareIds.length >= 2 && (
            <button
              type="button"
              onClick={() => setShowCompare(true)}
              className="btn-secondary text-xs"
            >
              <Scale className="w-4 h-4 text-[var(--accent-secondary)]" /> Compare ({compareIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={refreshing}
            className="btn-primary text-xs"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Updating...' : 'Refresh Recommendations'}
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-center gap-2.5">
        <Info className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
        <span>
          These are <strong className="text-[var(--text-primary)]">suggested civilian career paths</strong>{' '}
          based on transferable skills—not live job vacancies, employer endorsements, or guaranteed
          placements.
        </span>
      </div>

      {matches.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No Career Matches Generated Yet"
          description="Share your non-sensitive experience or refresh recommendations to discover civilian career families."
          actionLabel="Go to Experience Intake"
          actionTo="/experience"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {matches.map((career) => {
            const isComparing = compareIds.includes(career.id);
            return (
              <div
                key={career.id}
                role="button"
                tabIndex={0}
                onClick={() => setDetailCareer(career)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDetailCareer(career);
                  }
                }}
                aria-label={`View details for ${career.jobTitle}`}
                className={`glass-card p-6 flex flex-col justify-between space-y-5 cursor-pointer hover:border-[var(--accent-border)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] transition ${
                  career.isPreferred ? 'border-[var(--success-border)]' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] uppercase tracking-wider text-[var(--accent-secondary)] font-semibold">
                          {career.category}
                        </span>
                        {career.isPreferred && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--success-soft)] text-[var(--success)] text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> Preferred Target
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mt-1">
                        {career.jobTitle}
                      </h2>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-lg font-bold text-[var(--success)]">
                        {career.matchScore}%
                      </span>
                      <p className="text-[10px] text-[var(--text-muted)]">Est. Fit</p>
                    </div>
                  </div>

                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{career.whyItMatches}</p>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Relevant Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.relevantSkills.map((sk) => (
                        <span
                          key={sk}
                          className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-xs text-[var(--text-secondary)]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Skills to Develop</p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.missingSkills.map((ms) => (
                        <span
                          key={ms}
                          className="px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs text-[var(--text-muted)]"
                        >
                          {ms}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setDetailCareer(career); }}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleToggleSave(career.id); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition ${
                        career.isSaved
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {career.isSaved ? 'Saved' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleCompare(career.id); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border inline-flex items-center gap-1.5 transition ${
                        isComparing
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      {isComparing ? 'Selected' : 'Compare'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleSelectPreferred(career.id); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition ${
                      career.isPreferred
                        ? 'bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success-border)]'
                        : 'text-[var(--accent-secondary)] hover:bg-[var(--accent-soft)]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    {career.isPreferred ? 'Preferred' : 'Set Preferred'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {detailCareer && (() => {
        const extra = getCareerExplainability(detailCareer);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setDetailCareer(null)}
          >
            <div
              className="glass-card w-full max-w-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                      {detailCareer.category}
                    </p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-secondary)] font-semibold">
                      Illustrative Recommendation
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
                    {detailCareer.jobTitle}
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-mono text-xl font-bold text-[var(--success)]">
                      {detailCareer.matchScore}%
                    </span>
                    <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Est. Fit</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailCareer(null)}
                    className="p-1.5 rounded-lg btn-ghost"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Career Overview */}
              <div
                className="rounded-xl p-4 space-y-1.5"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
              >
                <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
                  Why This Career Is Recommended
                </h4>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {detailCareer.whyItMatches}
                </p>
              </div>

              {/* Matching & Missing Skills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Matching Transferable Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {detailCareer.relevantSkills.map((sk) => (
                      <span key={sk} className="skill-tag">{sk}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Missing Skills to Build
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {detailCareer.missingSkills.map((ms) => (
                      <span key={ms} className="skill-tag-muted">{ms}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Industry Relevance & Entry-Level Roles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Industry Relevance
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {extra.industries.map((ind) => (
                      <span key={ind} className="skill-tag-muted">{ind}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Suggested Entry-Level Roles
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs" style={{ color: 'var(--text-primary)' }}>
                    {extra.entryRoles.map((role) => (
                      <li key={role}>{role}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* How to Demonstrate Relevant Experience */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                  How You Can Demonstrate Relevant Experience
                </h4>
                <ul className="list-disc pl-5 space-y-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                  {extra.demonstrateTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>

              {/* Recommended Next Steps & Qualifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Recommended Next Steps
                  </h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {detailCareer.suggestedNextSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                    Relevant Optional Qualifications
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {detailCareer.relevantQualifications.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-between gap-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button
                  type="button"
                  onClick={() => setDetailCareer(null)}
                  className="btn-secondary text-xs"
                >
                  Back to Careers
                </button>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/skill-evidence"
                    className="btn-secondary text-xs"
                  >
                    Build Skill Evidence
                  </Link>
                  <Link
                    to={`/skill-gap?career=${encodeURIComponent(detailCareer.jobTitle)}`}
                    className="btn-primary text-xs"
                  >
                    Analyze Skill Gap <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Compare Modal */}
      {showCompare && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowCompare(false)}
        >
          <div
            className="glass-card w-full max-w-5xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  Compare Suggested Career Paths
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Side-by-side comparison of transferable skills, gaps, responsibilities, and preparation steps (illustrative data only).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="p-1.5 rounded-lg btn-ghost"
                aria-label="Close comparison"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {comparedCareers.map((c) => {
                const extra = getCareerExplainability(c);
                return (
                  <div
                    key={c.id}
                    className="rounded-xl p-4 space-y-3"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
                  >
                    <div>
                      <p className="text-xs font-semibold" style={{ color: 'var(--accent-secondary)' }}>{c.category}</p>
                      <h4 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>{c.jobTitle}</h4>
                      <p className="text-sm font-mono text-[var(--success)] mt-1">{c.matchScore}% Transferable Fit Est.</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Transferable Skill Match</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.relevantSkills.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Missing Skills</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.missingSkills.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Learning Requirements</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.relevantQualifications.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Related Responsibilities</p>
                      <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {extra.responsibilities.slice(0, 2).map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Suggested Preparation Steps</p>
                      <ul className="list-disc pl-4 space-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {c.suggestedNextSteps.slice(0, 2).map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
