import { lazy, Suspense, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Compass,
  Dna,
  FileText,
  GraduationCap,
  HeartHandshake,
  Lock,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { Reveal } from '@/components/common/Reveal';
import { LazyVideo } from '@/components/common/LazyVideo';
import { HeroSkillMap } from '@/components/landing/HeroSkillMap';
import { DnaHelix } from '@/components/landing/DnaHelix';

const CrystalChandelier3D = lazy(() => import('@/components/landing/CrystalChandelier3D'));

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Share your experience',
    description:
      'Describe your responsibilities in non-sensitive, everyday language. No classified or operational details required.',
  },
  {
    step: '02',
    title: 'Review your skill map',
    description:
      'The SkillDNA engine proposes civilian competencies with evidence. You approve, edit or reject every one.',
  },
  {
    step: '03',
    title: 'Explore career paths',
    description:
      'Compare suggested job families, understand the gaps, and build a focused learning plan.',
  },
  {
    step: '04',
    title: 'Build your next chapter',
    description:
      'Generate a resume from verified strengths and connect with mentors and transition opportunities.',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Structured experience intake',
    desc: 'Turn a plain-language summary of your service into an organized, reviewable professional profile.',
  },
  {
    icon: Dna,
    title: 'Explainable SkillDNA',
    desc: 'Each competency includes the supporting experience, a confidence estimate, and a civilian equivalent.',
  },
  {
    icon: Compass,
    title: 'Career intelligence',
    desc: 'Compare civilian job families against your verified strengths — never presented as guaranteed vacancies.',
  },
  {
    icon: Target,
    title: 'Skill gap analysis',
    desc: 'Separate skills you already have from the ones worth developing, with optional qualifications clearly marked.',
  },
  {
    icon: FileText,
    title: 'Civilian resume builder',
    desc: 'Draft, edit, save, and export a clean resume built only from information you have verified.',
  },
  {
    icon: GraduationCap,
    title: 'Personal learning roadmap',
    desc: 'Track objectives, activities, estimated durations, notes, and completion milestones in one place.',
  },
  {
    icon: Users,
    title: 'Mentorship discovery',
    desc: 'Find mentors by domain expertise and send structured requests with clear goals and topics.',
  },
  {
    icon: Briefcase,
    title: 'Opportunity discovery',
    desc: 'Explore training, apprenticeships, certifications, and employment pathways with save and report controls.',
  },
];

const FAQS = [
  {
    q: 'Do I need to share classified or sensitive military information?',
    a: 'No. SkillDNA AI is designed for non-sensitive descriptions only. You describe responsibilities and experience in general civilian language — never operational details, deployment locations, or classified information. The platform actively flags sensitive terminology.',
  },
  {
    q: 'How does the AI skill translation work?',
    a: 'You provide a plain-language summary of your experience. The engine proposes civilian competencies, each with the supporting experience quoted and a confidence estimate. Every suggestion is editable — you approve, edit, or reject each one before anything enters your profile or resume.',
  },
  {
    q: 'Are the career suggestions actual job listings?',
    a: 'Career matches are suggested pathways based on your verified skills — not guaranteed vacancies. The Opportunities section lists training, certifications and employment pathways with their source and verification status clearly labelled.',
  },
  {
    q: 'Who can see my information?',
    a: 'Only you. Your profile, skills, applications and progress are private to your account. Family members and supporters never receive access unless you explicitly choose to share selected details. You can export or delete your data at any time.',
  },
  {
    q: 'Is SkillDNA AI free to use?',
    a: 'Creating an account and exploring the core workflow is free. The platform is built to support the whole transition journey — from skill mapping to resume to mentorship.',
  },
  {
    q: 'What if I am not a veteran but want to help?',
    a: 'Employers, training providers, mentors and veteran-support organisations can reach out through the Contact page. We are actively building pathways for organisations that want to hire or support transitioning talent.',
  },
];

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: 'Privacy-first by design',
    desc: 'Sensitive-term guardrails and data minimization keep classified or operational details out of the platform.',
  },
  {
    icon: CheckCircle2,
    title: 'Human verification at every step',
    desc: 'Nothing enters your resume or career profile until you review and approve it.',
  },
  {
    icon: Lock,
    title: 'Your data stays yours',
    desc: 'Export your full profile as JSON, manage privacy settings, and request account deletion at any time.',
  },
];

export function LandingPage() {
  const { hash } = useLocation();
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [hash]);

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section
          className="border-b relative overflow-hidden"
          style={{
            borderColor: 'var(--border-color)',
            background:
              'radial-gradient(900px 420px at 88% -10%, color-mix(in srgb, var(--accent-primary) 14%, transparent), transparent 60%), radial-gradient(700px 380px at 8% 110%, color-mix(in srgb, var(--accent-secondary) 10%, transparent), transparent 60%), var(--bg-primary)',
          }}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="max-w-xl">
              <div
                className="inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
                PS 08 — SecondMission
              </div>

              <h1 className="mt-5 font-display text-3xl sm:text-4xl font-bold leading-[1.12] tracking-tight text-[var(--text-primary)]">
                Your Service Built Skills.{' '}
                <span style={{ color: 'var(--accent-primary)' }}>
                  Your Next Mission Starts Here.
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                Transform your experience into recognized civilian skills, discover meaningful
                career opportunities, and build your next chapter with SkillDNA AI.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/register" className="btn-primary px-5 py-3 text-[15px]">
                  Start Your Journey
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="btn-secondary px-5 py-3 text-[15px]"
                >
                  See how it works
                </button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-[var(--text-muted)]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
                  Non-sensitive inputs only
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
                  Explainable mapping
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
                  You approve every claim
                </span>
              </div>
            </div>

            <div className="w-full max-w-xl mx-auto lg:max-w-none space-y-4">
              {/* DNA helix visual */}
              <div
                className="rounded-xl overflow-hidden"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <div
                  className="flex items-center justify-between px-5 py-3"
                  style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-md flex items-center justify-center"
                      style={{ background: 'var(--accent-primary)' }}
                    >
                      <Dna className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Your transition pathway
                    </p>
                  </div>
                  <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    Experience → Opportunity
                  </span>
                </div>
                <div className="p-3 sm:p-5" style={{ height: 400 }}>
                  {prefersReducedMotion ? (
                    <DnaHelix className="w-full h-full" />
                  ) : (
                    <Suspense fallback={<DnaHelix className="w-full h-full" />}>
                      <CrystalChandelier3D />
                    </Suspense>
                  )}
                </div>
              </div>

              <HeroSkillMap />
            </div>
          </div>

          {/* Illustrative metrics */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              className="grid grid-cols-2 md:grid-cols-4 border-t"
              style={{ borderColor: 'var(--border-color)' }}
            >
              {[
                { value: '12 yrs', label: 'Experience mapped' },
                { value: '7', label: 'Verified competencies' },
                { value: '4', label: 'Suggested pathways' },
                { value: '78%', label: 'Readiness estimate' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`py-6 px-5 ${i !== 0 ? 'md:border-l' : ''}`}
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <p className="font-display text-2xl font-bold text-[var(--text-primary)]">{stat.value}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{stat.label}</p>
                </div>
              ))}
            </div>
            <p className="pb-5 text-[11px] text-[var(--text-muted)]">
              Illustrative figures from the fictional demo veteran profile.
            </p>
          </div>
        </section>

        {/* The transition problem */}
        <section className="py-20 lg:py-24" style={{ background: 'var(--bg-secondary)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <Reveal className="lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                  The transition gap
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                  Years of proven capability, described in a language civilian employers don&apos;t always recognise.
                </h2>
                <p className="mt-4 text-[var(--text-secondary)] leading-relaxed">
                  Service members build leadership, logistics, planning and crisis-management experience every
                  day. The challenge isn&apos;t capability — it&apos;s translation. SkillDNA AI exists to close
                  that gap with honest, explainable mapping.
                </p>
              </Reveal>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[
                  {
                    title: 'Jargon becomes clarity',
                    desc: 'Military terminology is translated into the plain-language competencies civilian job descriptions actually use.',
                  },
                  {
                    title: 'Hidden strengths surface',
                    desc: 'Coordination, accountability and calm under pressure become named, verifiable professional strengths.',
                  },
                  {
                    title: 'A path, not a guess',
                    desc: 'Suggested career families come with reasoning, skill gaps and next steps — never promises.',
                  },
                ].map((item, i) => (
                  <Reveal key={item.title} delay={i * 80} className="h-full">
                    <div className="glass-card p-6 h-full">
                      <h3 className="font-display text-[15px] font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{item.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                How it works
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                A clear path from service to a civilian career
              </h2>
              <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">
                Four guided steps, with a human decision at the centre of each one.
              </p>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS.map((item, i) => (
                <Reveal key={item.step} delay={i * 90} className="h-full">
                <div className="glass-card p-6 h-full">
                  <div
                    className="w-8 h-8 rounded-md flex items-center justify-center text-xs font-semibold"
                    style={{
                      background: 'var(--accent-soft)',
                      border: '1px solid var(--accent-border)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {item.step}
                  </div>
                  <h3 className="mt-4 font-display text-[15px] font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    {item.description}
                  </p>
                </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="py-20 lg:py-24 border-y"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                  Platform
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                  One connected workflow for a confident transition
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  Every capability is designed to reduce uncertainty — from the first experience
                  summary to the final resume export.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <Reveal key={feat.title} delay={(i % 4) * 70} className="h-full">
                  <div className="glass-card p-6 h-full">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <h3 className="mt-4 font-display text-[15px] font-semibold text-[var(--text-primary)]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                      {feat.desc}
                    </p>
                  </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* About / Trust */}
        <section id="about" className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <Reveal className="lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                Why it matters
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                Closing the translation gap between service and civilian work
              </h2>
              <p className="mt-4 text-[var(--text-secondary)] leading-relaxed">
                Veterans bring years of leadership, coordination, planning, and accountability. Civilian
                job descriptions often use different language. SkillDNA AI bridges that gap with
                transparent mapping, honest gap analysis, and user-verified resumes.
              </p>

              <div className="mt-8 space-y-5">
                {TRUST_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <div key={point.title} className="flex items-start gap-3.5">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">{point.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{point.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6" delay={120}>
              <div id="skill-translation" className="glass-card p-6 scroll-mt-24">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Verification preview
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[var(--text-primary)]">
                      Logistics &amp; Supply Flow
                    </h3>
                  </div>
                  <span
                    className="inline-flex items-center rounded-md px-2 py-1 text-[10px] font-semibold"
                    style={{
                      background: 'var(--warning-soft)',
                      border: '1px solid var(--warning-border)',
                      color: 'var(--warning)',
                    }}
                  >
                    Pending review
                  </span>
                </div>

                <div
                  className="mt-4 rounded-lg p-4 space-y-3"
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
                >
                  <div>
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">Civilian equivalent</p>
                    <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                      Supply Chain &amp; Logistics Coordination
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">Supporting experience</p>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                      Managed resources and coordinated multi-team operational readiness.
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[var(--text-muted)]">Confidence estimate</span>
                    <span className="text-xs font-semibold text-[var(--text-primary)]">84%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-card)' }}>
                    <div className="h-full rounded-full" style={{ width: '84%', background: 'var(--accent-primary)' }} />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button type="button" className="btn-primary text-xs px-3 py-2" disabled>
                    Approve
                  </button>
                  <button type="button" className="btn-secondary text-xs px-3 py-2" disabled>
                    Edit
                  </button>
                  <span className="ml-auto text-[10px] text-[var(--text-muted)]">
                    Illustrative preview
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="glass-card p-5">
                  <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Explainable by default
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    Every suggested competency links back to the experience you provided.
                  </p>
                </div>
                <div className="glass-card p-5">
                  <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Zero fabrication
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    Resumes never invent degrees, certifications, or employers.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Platform depth — every stage of the transition */}
        <section className="py-20 lg:py-24 border-y" style={{ borderColor: 'var(--border-color)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                Beyond the skill map
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                Every stage of the transition, in one place
              </h2>
              <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">
                SkillDNA AI is not just a translator — it is a complete career-transition workspace.
              </p>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div id="career-explorer" className="glass-card p-7 scroll-mt-24">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <Search className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Career Explorer
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Search and filter career pathways by industry, skill and location. See exactly which of your
                  verified competencies match, which are developing, and why each path is suggested.
                </p>
                <ul className="mt-4 space-y-2">
                  {['Skill-match explanations for every listing', 'Verified vs. unverified sources clearly labelled', 'Save opportunities and track applications'].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div id="resume-studio" className="glass-card p-7 scroll-mt-24">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <FileText className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Resume Studio
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  A guided builder that drafts civilian-language summaries and experience bullets strictly from
                  information you have reviewed and approved.
                </p>
                <ul className="mt-4 space-y-2">
                  {['Live preview across multiple templates', 'PDF export when you are ready', 'Version history — nothing is overwritten silently'].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div id="training" className="glass-card p-7 scroll-mt-24">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <GraduationCap className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Training &amp; Certifications
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Skill-gap analysis feeds a personalised learning roadmap with suggested activities,
                  durations and milestones you can actually track.
                </p>
                <ul className="mt-4 space-y-2">
                  {['Gap-based recommendations, not generic courses', 'Progress tracking per objective', 'Certification pathways clearly marked as suggestions'].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div id="mentorship" className="glass-card p-7 scroll-mt-24">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <Users className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Mentorship Network
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Discover mentors by domain expertise and transition experience. Send structured requests
                  with clear goals — every mentor profile is labelled by verification status.
                </p>
                <ul className="mt-4 space-y-2">
                  {['Mentor discovery by expertise and availability', 'Structured request workflow with status tracking', 'No invented endorsements — verification status is always visible'].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div id="employers" className="glass-card p-7 scroll-mt-24">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <BadgeCheck className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Employer Connections
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Explore employment pathways and opportunities from sources we label honestly — verified
                  employer programmes are distinguished from community listings.
                </p>
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  We do not fabricate employer partnerships or job vacancies. Listings show their source
                  and verification status.
                </p>
              </div>

              <div className="glass-card p-7">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <HeartHandshake className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Family Support
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  Transition affects the whole family. Find guidance, learning resources and community
                  support — with visibility into a veteran&apos;s progress only ever granted explicitly.
                </p>
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  Family members never receive automatic access to private veteran information.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Real environments — ambient video */}
        <section className="py-20 lg:py-24" style={{ background: 'var(--bg-secondary)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                In real environments
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                The world your next chapter happens in
              </h2>
              <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">
                Mentorship conversations, training rooms, and the meetings where careers are
                built. Stock footage from Pexels (free license) — muted, decorative, and loaded
                only when you scroll to it.
              </p>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { src: '/videos/mentorship.mp4', title: 'Mentorship', desc: 'One-to-one guidance from people who have made the transition.' },
                { src: '/videos/workshop.mp4', title: 'Training & certifications', desc: 'Classroom and workshop environments where new skills are built.' },
                { src: '/videos/career-meeting.mp4', title: 'Career exploration', desc: 'The interviews and meetings where civilian careers begin.' },
              ].map((v, i) => (
                <Reveal key={v.src} delay={i * 90} className="h-full">
                  <figure className="h-full flex flex-col">
                    <LazyVideo src={v.src} label={v.title} className="aspect-video w-full" />
                    <figcaption className="mt-3 px-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{v.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{v.desc}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { src: '/videos/group-meeting.mp4', title: 'Employer connections', desc: 'Teams hiring and onboarding transitioning talent.' },
                { src: '/videos/team-laptops.mp4', title: 'Resume & profile building', desc: 'Focused work sessions — the kind your SkillDNA profile supports.' },
              ].map((v, i) => (
                <Reveal key={v.src} delay={i * 90} className="h-full">
                  <figure className="h-full flex flex-col">
                    <LazyVideo src={v.src} label={v.title} className="aspect-video w-full" />
                    <figcaption className="mt-3 px-1">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{v.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{v.desc}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Impact — clearly labelled illustrative stories */}
        <section className="py-20 lg:py-24" style={{ background: 'var(--bg-secondary)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                Impact
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                What the transition journey looks like
              </h2>
              <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">
                Illustrative examples of how veterans use the platform. These are not real user
                testimonials.
              </p>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  icon: Route,
                  title: 'From service summary to mapped skills',
                  desc: 'A transitioning service member describes twelve years of logistics coordination in plain language. SkillDNA proposes civilian competencies — each with the supporting experience quoted and a confidence estimate — for the veteran to approve, edit or reject.',
                },
                {
                  icon: ClipboardList,
                  title: 'From skill map to a working plan',
                  desc: 'Approved competencies feed career matches, a gap analysis and a learning roadmap with milestones. The veteran builds a resume only from verified strengths and exports a clean PDF.',
                },
                {
                  icon: HeartHandshake,
                  title: 'A family that understands the journey',
                  desc: 'With explicit consent, a veteran shares selected progress milestones with a spouse or career coach, so the whole support network can encourage the transition.',
                },
              ].map((story, i) => {
                const Icon = story.icon;
                return (
                  <Reveal key={story.title} delay={i * 90} className="h-full">
                  <div className="glass-card p-6 flex flex-col h-full">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <h3 className="mt-4 font-display text-[15px] font-semibold text-[var(--text-primary)]">
                      {story.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)] flex-1">
                      {story.desc}
                    </p>
                    <p className="mt-4 text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      Illustrative example
                    </p>
                  </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 lg:py-24 border-y" style={{ borderColor: 'var(--border-color)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                  FAQ
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                  Questions, answered honestly
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Still unsure about something?{' '}
                  <Link to="/contact" className="font-medium underline" style={{ color: 'var(--accent-primary)' }}>
                    Talk to us
                  </Link>
                  .
                </p>
              </Reveal>
            </div>
            <div className="lg:col-span-8 space-y-3">
              {FAQS.map((faq, i) => (
                <Reveal key={faq.q} delay={i * 60}>
                  <details
                    className="glass-card group"
                    style={{ background: 'var(--bg-card)' }}
                  >
                    <summary
                      className="cursor-pointer list-none px-6 py-4 flex items-center justify-between gap-4 text-sm font-semibold text-[var(--text-primary)]"
                    >
                      {faq.q}
                      <span
                        className="text-lg leading-none transition-transform duration-200 group-open:rotate-45"
                        style={{ color: 'var(--accent-primary)' }}
                        aria-hidden="true"
                      >
                        +
                      </span>
                    </summary>
                    <p className="px-6 pb-5 text-sm leading-relaxed text-[var(--text-muted)]">
                      {faq.a}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div
                className="rounded-2xl px-8 py-12 sm:px-12 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
              >
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
                    Questions before you begin?
                  </h2>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                    Whether you&apos;re a veteran, an employer, a training provider or a supporter —
                    our team reads every message and replies within one business day.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
                    <a href="mailto:chiragchouksey0809@gmail.com" className="hover:text-[var(--text-primary)] transition-colors font-medium">
                      chiragchouksey0809@gmail.com
                    </a>
                    <a href="tel:+919665267463" className="hover:text-[var(--text-primary)] transition-colors font-medium">
                      +91 96652 67463
                    </a>
                  </div>
                </div>
                <div className="flex flex-wrap lg:justify-end gap-3">
                  <Link to="/contact" className="btn-primary px-6 py-3 text-[15px]">
                    Contact Us
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/register" className="btn-secondary px-6 py-3 text-[15px]">
                    Start Your Journey
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-20 lg:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              className="rounded-2xl px-8 py-12 sm:px-12 sm:py-14"
              style={{
                background:
                  'linear-gradient(115deg, #2b1f6e 0%, #4c2fb8 55%, #3a63d8 100%)',
                color: '#ffffff',
              }}
            >
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  Your next mission starts with a clear map.
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.78)' }}>
                  Create an account, or explore the fictional demo veteran profile to see the full
                  workflow before you enter anything of your own.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
                    style={{ background: '#ffffff', color: '#1c1738' }}
                  >
                    Get started free
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
                    style={{
                      background: 'transparent',
                      border: '1px solid rgba(255,255,255,0.45)',
                      color: '#ffffff',
                    }}
                  >
                    Sign in / try the demo
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
