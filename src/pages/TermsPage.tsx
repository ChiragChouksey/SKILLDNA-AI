import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-6">
        <div className="glass-card p-8 space-y-5">
          <h1 className="font-display text-3xl font-bold">Terms & Conditions</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Effective Date: 2026 • SkillDNA AI — From Service to Success
          </p>

          <section className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              1. Advisory Career Intelligence
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              SkillDNA AI provides educational career translation, skill gap insights, and resume
              drafting assistance. Career recommendations are suggested career families, not live
              job vacancies or guaranteed employment placements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              2. Acceptable & Safe Use
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              You agree not to submit classified, restricted, or sensitive operational military
              information, and to verify all AI-generated skill summaries and resume drafts for
              accuracy before sharing with prospective employers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              3. Demo Mode Notice
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              When Demo Mode is active, sample mentors, opportunities, and accounts (such as Alex
              Morgan) represent fictional demonstration data only.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
