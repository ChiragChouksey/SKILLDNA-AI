import { ArrowRight, BadgeCheck, Briefcase, CheckCircle2, Dna, Sparkles } from 'lucide-react';

const SKILLS = [
  { name: 'Team Leadership', level: 92 },
  { name: 'Operations Coordination', level: 90 },
  { name: 'Logistics & Supply Flow', level: 84 },
];

const CAREERS = [
  { title: 'Operations Coordinator', fit: 91 },
  { title: 'Logistics Coordinator', fit: 87 },
];

export function HeroSkillMap() {
  return (
    <div
      className="w-full rounded-xl overflow-hidden"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-lg)',
      }}
      aria-label="Illustrative SkillDNA mapping diagram"
    >
      {/* Panel header */}
      <div
        className="flex items-center justify-between gap-3 px-5 py-3.5"
        style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center"
            style={{ background: 'var(--accent-primary)' }}
          >
            <Dna className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              SkillDNA map
            </p>
            <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              Illustrative demo profile
            </p>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium"
          style={{
            background: 'var(--success-soft)',
            border: '1px solid var(--success-border)',
            color: 'var(--success)',
          }}
        >
          <BadgeCheck className="w-3 h-3" />
          Human verified
        </span>
      </div>

      <div className="p-5 space-y-3">
        {/* Experience */}
        <div
          className="rounded-lg p-4"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Experience
            </p>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            “Coordinated teams, schedules and resources across 12 years of service.”
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['Team leadership', 'Scheduling', 'Resource planning'].map((tag) => (
              <span
                key={tag}
                className="rounded px-2 py-0.5 text-[10px] font-medium"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-center" aria-hidden="true">
          <ArrowRight className="w-4 h-4 rotate-90 lg:rotate-0" style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Mapped competencies */}
        <div
          className="rounded-lg p-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dna className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Mapped competencies
              </p>
            </div>
            <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
              3 shown
            </span>
          </div>
          <div className="mt-3 space-y-2.5">
            {SKILLS.map((skill) => (
              <div key={skill.name}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {skill.name}
                  </span>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {skill.level}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${skill.level}%`, background: 'var(--accent-primary)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center" aria-hidden="true">
          <ArrowRight className="w-4 h-4 rotate-90 lg:rotate-0" style={{ color: 'var(--text-muted)' }} />
        </div>

        {/* Career pathways */}
        <div
          className="rounded-lg p-4"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
        >
          <div className="flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Suggested pathways
            </p>
          </div>
          <div className="mt-3 space-y-2.5">
            {CAREERS.map((career) => (
              <div
                key={career.title}
                className="flex items-center justify-between gap-3 rounded-md px-3 py-2"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
              >
                <span className="text-[11px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {career.title}
                </span>
                <span className="text-[10px] font-semibold shrink-0" style={{ color: 'var(--success)' }}>
                  {career.fit}% fit
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            Every mapping is explainable and approved by the veteran before use.
          </p>
        </div>
      </div>
    </div>
  );
}
