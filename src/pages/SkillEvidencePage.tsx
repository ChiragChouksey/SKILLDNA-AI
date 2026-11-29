import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Copy,
  Dna,
  FileText,
  Info,
  Lightbulb,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { apiFetch } from '@/services/api';
import type { UserSkill } from '@/types';

interface EvidenceEntry {
  skillId: string;
  skillName: string;
  civilianRelevance: string;
  exampleAchievement: string;
  evidenceSuggestions: string[];
  resumeReadyWording: string;
}

export function SkillEvidencePage() {
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [evidence, setEvidence] = useState<EvidenceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<EvidenceEntry | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [sk, ev] = await Promise.all([
          apiFetch<UserSkill[]>('/api/skills'),
          apiFetch<EvidenceEntry[]>('/api/skills/evidence'),
        ]);
        setSkills(sk);
        setEvidence(ev);
        if (ev.length > 0) setSelected(ev[0]);
      } catch {
        toast.error('Failed to load skill evidence');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <DashboardLayout><LoadingSkeleton rows={4} /></DashboardLayout>;

  if (skills.length === 0) {
    return (
      <DashboardLayout>
        <EmptyState
          icon={Dna}
          title="No Skills in Your SkillDNA Yet"
          description="Complete the Experience Intake and AI analysis first to populate your transferable skill profile."
          actionLabel="Go to Experience Intake"
          actionTo="/experience"
        />
      </DashboardLayout>
    );
  }

  const filteredEvidence = evidence.filter((ev) =>
    ev.skillName.toLowerCase().includes(search.toLowerCase())
  );

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard'));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Skill Evidence Builder
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            For every transferable skill, build evidence-based achievement statements and resume-ready language.
          </p>
        </div>

        {/* Disclaimer */}
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}
        >
          <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
          <span>
            Achievement statements use placeholder language. <strong style={{ color: 'var(--text-primary)' }}>Do not add specific numbers, timelines, or certifications</strong> unless you can verify them from your own records.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Skill List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search skills..."
                className="input-field pl-10"
                aria-label="Search skills"
              />
            </div>
            <div className="glass-card p-3 space-y-1 max-h-[520px] overflow-y-auto">
              {filteredEvidence.length === 0 ? (
                <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>No matching skills</p>
              ) : (
                filteredEvidence.map((ev) => {
                  const skill = skills.find((s) => s.id === ev.skillId);
                  const isSelected = selected?.skillId === ev.skillId;
                  return (
                    <button
                      key={ev.skillId}
                      type="button"
                      onClick={() => setSelected(ev)}
                      className="w-full text-left p-3 rounded-xl border transition"
                      style={{
                        background: isSelected ? 'var(--accent-soft)' : 'transparent',
                        borderColor: isSelected ? 'var(--accent-primary)' : 'transparent',
                      }}
                    >
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{ev.skillName}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {skill?.category || 'General'} · {skill?.verificationStatus || 'pending'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Evidence Detail */}
          <div className="lg:col-span-8">
            {selected ? (
              <div className="space-y-5">
                {/* Title */}
                <div className="glass-card p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Dna className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
                    <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {selected.skillName}
                    </h2>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{selected.civilianRelevance}</p>
                </div>

                {/* Achievement Statement */}
                <div className="glass-card p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      Example Achievement Statement
                    </h3>
                  </div>
                  <div
                    className="rounded-xl p-4 text-sm leading-relaxed"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    {selected.exampleAchievement}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Replace bracketed placeholders like [team size] or [result] with your actual verified experience.
                  </p>
                </div>

                {/* Evidence Suggestions */}
                <div className="glass-card p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" style={{ color: 'var(--warning)' }} />
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      Evidence You Can Reference
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {selected.evidenceSuggestions.map((ev, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span
                          className="mt-0.5 w-4 h-4 rounded-full text-[10px] flex items-center justify-center shrink-0 font-bold"
                          style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)' }}
                        >
                          {i + 1}
                        </span>
                        {ev}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Resume-Ready Wording */}
                <div className="glass-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                      <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                        Resume-Ready Wording
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selected.resumeReadyWording)}
                      className="btn-ghost text-xs px-3 py-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>
                  <div
                    className="rounded-xl px-4 py-3 text-sm leading-relaxed font-mono"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    {selected.resumeReadyWording}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Adapt this to match your actual responsibilities. Never fabricate specific numbers or certifications.
                  </p>
                </div>
              </div>
            ) : (
              <div
                className="glass-card p-12 flex flex-col items-center justify-center text-center gap-3"
                style={{ color: 'var(--text-muted)' }}
              >
                <Dna className="w-12 h-12 opacity-30" />
                <p className="text-sm">Select a skill from the list to view its evidence guide.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
