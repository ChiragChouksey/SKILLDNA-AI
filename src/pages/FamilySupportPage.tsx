import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  HeartHandshake,
  Lock,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';

const FOR_VETERANS = [
  {
    title: 'Share progress on your terms',
    desc: 'You decide what family members can see. SkillDNA AI never shares your profile, skills, or progress automatically — visibility is always an explicit choice you control in Settings.',
  },
  {
    title: 'Give supporters a vocabulary',
    desc: 'Your SkillDNA map translates service experience into civilian language. Sharing approved competencies helps family understand the real capabilities behind the transition.',
  },
  {
    title: 'Point them to real resources',
    desc: 'Caregivers and spouses often carry the logistics of a move. The resources below are designed for the whole household, not just the service member.',
  },
];

const FOR_FAMILIES = [
  {
    icon: MessageCircle,
    title: 'How to talk about the transition',
    desc: 'Focus on skills and options rather than timelines. Ask what civilian role sounds interesting — the answers often reveal strengths the service member has not named yet.',
  },
  {
    icon: BookOpen,
    title: 'What to learn together',
    desc: 'Resume basics, interview practice and industry terminology are learnable skills. Practising together reduces the pressure on any one person.',
  },
  {
    icon: Users,
    title: 'Build the support circle',
    desc: 'Mentors, transition officers, family and peer veterans all play a role. SkillDNA AI helps the veteran organise these connections in one place.',
  },
];

const RESOURCES = [
  {
    title: 'Transition assistance programmes',
    desc: 'Most service branches and governments offer structured transition support, including resume help and career counselling. Ask your transition office what is available to your household.',
  },
  {
    title: 'Caregiver and family support networks',
    desc: 'Veteran-serving organisations frequently run family programmes covering relocation, education and emotional wellbeing. Availability varies by region — verify current offerings directly.',
  },
  {
    title: 'Learning together',
    desc: 'The learning roadmap inside SkillDNA AI is visible to the veteran only. With their consent, you can review the same training suggestions and encourage completion.',
  },
  {
    title: 'Financial and relocation planning',
    desc: 'Civilian salary bands, cost-of-living differences and relocation timelines are common family stress points. Plan these conversations early and involve the whole household.',
  },
];

export function FamilySupportPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
          Family &amp; supporters
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
          Supporting the transition, together
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl">
          Career transition is a household journey. This guide helps veterans and the people around
          them — spouses, parents, caregivers and mentors — navigate it with clarity and consent.
        </p>
      </div>

      {/* Consent model */}
      <div
        className="rounded-xl px-5 py-4 flex items-start gap-3"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
      >
        <Lock className="w-5 h-5 mt-0.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
        <div className="text-sm">
          <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            Privacy is non-negotiable
          </p>
          <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
            Family members never receive automatic access to a veteran&apos;s profile, skills,
            applications or progress.{' '}
            {user ? (
              <Link to="/settings" className="font-medium underline" style={{ color: 'var(--accent-primary)' }}>
                Review your sharing preferences in Settings
              </Link>
            ) : (
              'The veteran controls every shared detail explicitly.'
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* For veterans */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display text-lg font-semibold">For veterans</h2>
          </div>
          <div className="space-y-5">
            {FOR_VETERANS.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--success)' }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* For families */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <HeartHandshake className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display text-lg font-semibold">For families &amp; supporters</h2>
          </div>
          <div className="space-y-5">
            {FOR_FAMILIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--accent-primary)' }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-muted)]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Resources */}
      <section>
        <h2 className="font-display text-xl font-semibold mb-4">Practical resources</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {RESOURCES.map((resource) => (
            <div key={resource.title} className="glass-card p-6">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {resource.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{resource.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-[var(--text-muted)]">
          Resource availability varies by country and region. Always verify current programmes and
          eligibility directly with the provider.
        </p>
      </section>
    </DashboardLayout>
  );
}
