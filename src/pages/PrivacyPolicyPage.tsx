import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-6">
        <div className="glass-card p-8 space-y-5">
          <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Effective Date: 2026 • SkillDNA AI — From Service to Success
          </p>

          <section className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              1. Non-Sensitive Data Minimization
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              SkillDNA AI is strictly designed for non-sensitive career translation. Users must never
              submit classified, operational, deployment-location, or security-sensitive military
              records. We collect only the minimum career narrative, skills, and preferences needed
              to build your civilian SkillDNA profile.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              2. User Ownership, Export & Deletion
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              You retain complete control over your profile, SkillDNA verifications, learning
              roadmap, and saved resumes. You may export a copy of your data or submit an account
              deletion request at any time in Account Settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              3. AI Processing Safeguards
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              All AI requests execute strictly on the backend server. API keys are never exposed in
              client code. Confidence scores and career recommendations are advisory estimates and
              not formal credential validations.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
