import type { ReactNode } from 'react';
import { CheckCircle2, Dna, Lock, ShieldCheck } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

const POINTS = [
  {
    icon: Dna,
    title: 'Explainable skill mapping',
    description: 'Every competency links back to the experience that supports it.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified before it is used',
    description: 'You review and approve each claim before it reaches your resume.',
  },
  {
    icon: Lock,
    title: 'Privacy-first by design',
    description: 'Non-sensitive inputs only. Your data stays under your control.',
  },
];

/**
 * Shared frame for authentication screens. Keeps the public navigation and
 * footer intact while presenting a restrained, two-column layout on desktop.
 */
export function AuthShell({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      <PublicHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--accent-secondary)' }}
            >
              SkillDNA AI
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-[var(--text-primary)]">
              From service to a confident civilian career.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              A structured, human-verified way to translate your experience into civilian
              competencies, realistic pathways, and a resume you can stand behind.
            </p>

            <ul className="mt-8 space-y-5">
              {POINTS.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex items-start gap-3">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div
              className="mt-8 rounded-lg p-4"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
              }}
            >
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                “I could finally explain what I actually did — in language a hiring manager
                recognised.”
              </p>
              <p className="mt-2 text-[11px] font-medium text-[var(--text-muted)]">
                Fictional demo veteran profile
              </p>
            </div>
          </aside>

          <div
            className={`w-full ${wide ? 'lg:col-span-7 max-w-xl' : 'lg:col-span-5 lg:col-start-8 max-w-md'} mx-auto lg:mx-0`}
          >
            {children}
            <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-px" style={{ color: 'var(--success)' }} />
              Never enter classified, operational, or deployment-sensitive information.
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
