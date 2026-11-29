import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <img
        src="/assets/skilldna-logo.svg"
        alt="SkillDNA AI"
        className="w-8 h-8 rounded-lg"
      />
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display font-bold text-[17px] tracking-tight text-[var(--text-primary)]">
            Skill<span className="text-[var(--accent-secondary)]">DNA</span> AI
          </span>
          <span className="mt-1 text-[9px] font-medium tracking-[0.14em] uppercase text-[var(--text-muted)]">
            Career Transition Platform
          </span>
        </div>
      )}
    </Link>
  );
}
