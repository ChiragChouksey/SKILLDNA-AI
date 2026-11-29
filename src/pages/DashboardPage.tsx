import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Dna,
  FileText,
  GraduationCap,
  Languages,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';
import type { DashboardData } from '@/types';

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch<DashboardData>('/api/dashboard')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={5} />
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <div className="glass-card p-8 text-center">
          <p className="text-[var(--danger)] text-sm">{error || 'Unable to load dashboard'}</p>
        </div>
      </DashboardLayout>
    );
  }

  const { profile, summary } = data;

  const cards = [
    {
      label: 'SkillDNA Profile Status',
      value: summary.skillDnaStatus,
      sub: `${summary.approvedSkillsCount} verified`,
      icon: Dna,
      to: '/skilldna',
      accent: 'text-[var(--accent-secondary)]',
    },
    {
      label: 'Identified Skills',
      value: String(summary.identifiedSkillsCount),
      sub: 'Transferable competencies',
      icon: Sparkles,
      to: '/skilldna',
      accent: 'text-[var(--accent-primary)]',
    },
    {
      label: 'Career Matches',
      value: String(summary.careerMatchesCount),
      sub: 'Suggested career paths',
      icon: Compass,
      to: '/career-match',
      accent: 'text-[var(--accent-secondary)]',
    },
    {
      label: 'Learning Progress',
      value: `${summary.learningProgress}%`,
      sub: 'Roadmap completion',
      icon: GraduationCap,
      to: '/learning-roadmap',
      accent: 'text-[var(--success)]',
    },
    {
      label: 'Resume Status',
      value: summary.resumeStatus,
      sub: 'Civilian-ready drafts',
      icon: FileText,
      to: '/resume-builder',
      accent: 'text-[var(--accent-secondary)]',
    },
  ];

  const nextAction =
    summary.identifiedSkillsCount === 0
      ? {
          title: 'Step 1: Add Your Non-Sensitive Experience',
          description: 'Share your responsibilities so the SkillDNA Engine can map your transferable civilian skills.',
          cta: 'Start Experience Intake',
          to: '/experience',
        }
      : summary.approvedSkillsCount === 0
        ? {
            title: 'Step 2: Review & Verify Your SkillDNA Profile',
            description: 'Approve or refine your discovered competencies to unlock tailored career matches and readiness metrics.',
            cta: 'Verify SkillDNA Skills',
            to: '/skilldna',
          }
        : !profile.preferredCareerId
          ? {
              title: 'Step 3: Compare & Select a Target Career',
              description: 'Explore career explanations, compare up to 3 civilian paths, and choose your preferred transition target.',
              cta: 'Explore Career Match',
              to: '/career-match',
            }
          : summary.learningProgress < 100
            ? {
                title: 'Next Recommended Action: Continue Your Transition Roadmap',
                description: 'Complete your next skill-building milestone or prepare evidence-backed resume statements.',
                cta: 'Open Transition Roadmap',
                to: '/learning-roadmap',
              }
            : {
                title: 'Next Recommended Action: Finalize Resume & Connect with Mentors',
                description: 'Export your civilian-ready resume and explore mentorship or verified transition opportunities.',
                cta: 'Open Resume Builder',
                to: '/resume-builder',
              };

  return (
    <DashboardLayout>
      {/* Welcome Banner */}
      <section className="glass-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Welcome back, {profile.fullName}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            Your experience has value. Let&apos;s discover where it can take you.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/transition-bridge" className="btn-secondary">
            <Zap className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
            Transition Bridge
          </Link>
          <Link to="/skilldna" className="btn-primary">
            Explore SkillDNA
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Next Recommended Action Banner */}
      <section
        className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ borderColor: 'var(--accent-border)' }}
      >
        <div className="space-y-1">
          <span className="phase-badge">Recommended Next Step</span>
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {nextAction.title}
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            {nextAction.description}
          </p>
        </div>
        <Link to={nextAction.to} className="btn-primary shrink-0 text-xs sm:text-sm">
          {nextAction.cta} <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* SkillDNA Transition Bridge Quick Tools */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Transition Bridge',
            desc: 'Guided 6-phase military-to-civilian journey',
            to: '/transition-bridge',
            icon: Zap,
          },
          {
            title: 'Skill Translator',
            desc: 'Convert responsibilities to civilian terms',
            to: '/skill-translator',
            icon: Languages,
          },
          {
            title: 'Skill Evidence Builder',
            desc: 'Turn skills into resume-ready proof',
            to: '/skill-evidence',
            icon: Star,
          },
          {
            title: 'Career Readiness',
            desc: '6-dimension transition readiness check',
            to: '/career-readiness',
            icon: TrendingUp,
          },
        ].map((tool) => {
          const Icon = tool.icon;
          return (
            <Link key={tool.to} to={tool.to} className="glass-card-hover p-4 flex items-start gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'var(--accent-soft)' }}
              >
                <Icon className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{tool.title}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{tool.desc}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* 5 Status Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="glass-card-hover p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{card.label}</span>
                <Icon className={`w-4 h-4 ${card.accent}`} />
              </div>
              <div className="mt-3">
                <p className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{card.value}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{card.sub}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Transferable Skills */}
        <section className="lg:col-span-6 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Your Top Transferable Skills</h2>
            <Link to="/skilldna" className="text-xs text-[var(--accent-secondary)] hover:underline">
              View All
            </Link>
          </div>
          {data.topSkills.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-[var(--text-muted)]">
                No transferable skills analyzed yet. Start with your non-sensitive experience.
              </p>
              <Link to="/experience" className="btn-primary">
                Analyze Experience
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data.topSkills.map((sk) => (
                <div
                  key={sk.id}
                  className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">{sk.skillName}</span>
                      {sk.verificationStatus === 'approved' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)]" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{sk.suggestedCivilianCompetency}</p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-secondary)] shrink-0">
                    {sk.confidenceLevel}% est.
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recommended Career Paths */}
        <section className="lg:col-span-6 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">Recommended Career Paths</h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Suggested career families (not live job vacancies)
              </p>
            </div>
            <Link to="/career-match" className="text-xs text-[var(--accent-secondary)] hover:underline">
              Compare Paths
            </Link>
          </div>
          {data.recommendedCareers.length === 0 ? (
            <p className="py-6 text-sm text-[var(--text-muted)] text-center">
              Complete Experience Analysis to see suggested civilian career families.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recommendedCareers.map((career) => (
                <div
                  key={career.id}
                  className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{career.jobTitle}</span>
                    <span className="text-xs font-semibold text-[var(--success)]">
                      {career.matchScore}% Fit Est.
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">{career.whyItMatches}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Continue Your Learning */}
        <section className="lg:col-span-4 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Continue Your Learning</h2>
            <Link to="/learning-roadmap" className="text-xs text-[var(--accent-secondary)] hover:underline">
              Roadmap
            </Link>
          </div>
          {data.roadmapPreview.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Generate a personalized roadmap from your Skill Gap Analysis.
            </p>
          ) : (
            <div className="space-y-3">
              {data.roadmapPreview.map((item) => (
                <div key={item.id} className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[var(--text-primary)] truncate">{item.skillToLearn}</span>
                    <span className="text-[var(--accent-secondary)]">{item.progressPercent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-[var(--bg-hover-strong)] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)]"
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Activity */}
        <section className="lg:col-span-4 glass-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Recent Activity</h2>
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No recent activity recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentActivity.map((act) => (
                <li
                  key={act.id}
                  className="flex items-start gap-2.5 text-xs text-[var(--text-muted)] border-b border-[var(--border-color)] pb-2.5 last:border-none"
                >
                  <Award className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[var(--text-secondary)]">{act.label}</p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      {new Date(act.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recommended Opportunities */}
        <section className="lg:col-span-4 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recommended Opportunities</h2>
            <Link to="/opportunities" className="text-xs text-[var(--accent-secondary)] hover:underline">
              Explore
            </Link>
          </div>
          <div className="space-y-3">
            {data.recommendedOpportunities.map((opp) => (
              <Link
                key={opp.id}
                to="/opportunities"
                className="block rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3 hover:border-[var(--accent-border)] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)] truncate">{opp.title}</span>
                  <Briefcase className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" />
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  {opp.organization} • {opp.category}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
