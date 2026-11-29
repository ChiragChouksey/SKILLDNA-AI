import { useEffect, useId, useRef, type ReactNode } from "react";
import { ArrowUpRight, Check, ChevronRight, Dna, X, type LucideIcon } from "lucide-react";
import { useStore } from "./store";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a className="brand" href="#overview" aria-label="SkillDNA AI overview">
      <span className="brand-mark">
        <Dna size={25} strokeWidth={1.6} />
      </span>
      {!compact && (
        <span>
          SkillDNA<span className="brand-ai">AI</span>
          <small>FROM SERVICE TO SUCCESS.</small>
        </span>
      )}
    </a>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  );
}
export function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
export function Tag({ children, tone = "" }: { children: ReactNode; tone?: string }) {
  return <span className={`tag ${tone}`}>{children}</span>;
}
export function Progress({ value, copper = false }: { value: number; copper?: boolean }) {
  return (
    <div
      className={`progress ${copper ? "copper" : ""}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <div className="panel-heading">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const id = useId();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const items = ref.current?.querySelectorAll<HTMLElement>(
          'button, a[href], input, select, textarea, [tabindex="0"]',
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first || document.activeElement === ref.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        ref={ref}
        tabIndex={-1}
      >
        <div className="modal-heading">
          <h2 id={id}>{title}</h2>
          <button className="icon-btn" aria-label="Close dialog" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Empty({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty">
      <Dna size={32} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function ArrowLink({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a className="text-link" href={`#${href}`}>
      {children}
      <ArrowUpRight size={15} />
    </a>
  );
}
export function StatCard({
  icon: Icon,
  title,
  value,
  detail,
  href,
  copper,
}: {
  icon: LucideIcon;
  title: string;
  value: ReactNode;
  detail: string;
  href: string;
  copper?: boolean;
}) {
  return (
    <a className="stat-card" href={`#${href}`}>
      <div className="stat-top">
        <span className={`stat-icon ${copper ? "warm" : ""}`}>
          <Icon size={18} />
        </span>
        <ArrowUpRight size={15} className="muted" />
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{title}</div>
      <div className="stat-detail">
        <span className="tiny-dot" />
        {detail}
      </div>
    </a>
  );
}
export function DemoNotice({ short = false }: { short?: boolean }) {
  return (
    <div className="demo-notice">
      <span className="tiny-dot" />
      <span>
        {short
          ? "AI-assisted demo simulation"
          : "AI-assisted demo simulation. Insights are illustrative, not validated predictions. Your data stays in this browser."}
      </span>
    </div>
  );
}
export function SkillGraph({
  skills,
  selected,
  onSelect,
  compact = false,
}: {
  skills: string[];
  selected?: string;
  onSelect?: (skill: string) => void;
  compact?: boolean;
}) {
  const coords = [
    [235, 42],
    [354, 82],
    [393, 172],
    [342, 251],
    [214, 278],
    [95, 235],
    [62, 136],
    [131, 65],
    [288, 130],
    [161, 193],
    [303, 220],
    [170, 118],
  ];
  const shown = skills.slice(0, 12);
  return (
    <div className={`skill-graph ${compact ? "compact" : ""}`}>
      <svg
        viewBox="0 0 460 320"
        role={onSelect ? "group" : "img"}
        aria-label="Connected map of your transferable skills"
      >
        <defs>
          <radialGradient id="node-light">
            <stop stopColor="#93a381" />
            <stop offset="1" stopColor="#45543b" />
          </radialGradient>
        </defs>
        <circle
          cx="230"
          cy="158"
          r="108"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".07"
          strokeDasharray="3 6"
        />
        <circle cx="230" cy="158" r="70" fill="none" stroke="currentColor" strokeOpacity=".06" />
        {shown.map((s, i) => {
          const [x, y] = coords[i];
          const [nx, ny] = coords[(i + 2) % shown.length];
          return (
            <g key={s}>
              <line
                x1="230"
                y1="158"
                x2={x}
                y2={y}
                stroke="#78866B"
                strokeOpacity=".35"
                strokeWidth="1"
              />
              <line
                x1={x}
                y1={y}
                x2={nx}
                y2={ny}
                stroke="#78866B"
                strokeOpacity=".17"
                strokeWidth=".8"
              />
            </g>
          );
        })}
        <circle cx="230" cy="158" r="40" fill="#78866B" fillOpacity=".08" />
        <circle cx="230" cy="158" r="29" fill="url(#node-light)" />
        <text x="230" y="163" textAnchor="middle" fill="#f7f5ef" fontSize="12" fontWeight="600">
          YOU
        </text>
        {shown.map((s, i) => {
          const [x, y] = coords[i];
          const active = selected === s;
          return (
            <g
              className={onSelect ? "graph-node interactive" : "graph-node"}
              key={s}
              role={onSelect ? "button" : undefined}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={`Explore ${s}`}
              onClick={() => onSelect?.(s)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect?.(s);
                }
              }}
            >
              <title>{s} — click to explore this skill</title>
              <circle
                cx={x}
                cy={y}
                r={active ? 17 : 13}
                fill={i % 3 === 1 ? "#B87950" : "#78866B"}
                fillOpacity=".13"
              />
              <circle
                cx={x}
                cy={y}
                r={active ? 8 : 5.5}
                fill={i % 3 === 1 ? "#B87950" : "#617153"}
              />
              <circle cx={x - 1} cy={y - 1} r="1.5" fill="#e9e4d8" fillOpacity=".7" />
              <text
                x={x}
                y={y + (i === 0 || i === 7 ? -19 : 26)}
                textAnchor="middle"
                fill="currentColor"
                fontSize={compact ? 9.5 : 10}
                fontWeight="500"
              >
                {s}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
export function DNA({ className = "" }: { className?: string }) {
  const points = Array.from({ length: 29 }, (_, i) => {
    const t = i / 28;
    const angle = t * Math.PI * 3.4;
    return {
      x: 240 + Math.sin(angle) * 80,
      x2: 240 - Math.sin(angle) * 80,
      y: 22 + t * 300,
      z: Math.cos(angle),
    };
  });
  return (
    <div
      className={`dna-visual ${className}`}
      aria-label="Dimensional double helix representing experience connected to future opportunity"
      role="img"
    >
      <svg viewBox="0 0 480 350">
        <defs>
          <linearGradient id="helix-stroke" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#C5D2AA" />
            <stop offset=".5" stopColor="#78866B" />
            <stop offset="1" stopColor="#D4A47D" />
          </linearGradient>
          <radialGradient id="helix-dot">
            <stop stopColor="#f1ebd5" />
            <stop offset=".55" stopColor="#acb795" />
            <stop offset="1" stopColor="#687857" />
          </radialGradient>
        </defs>
        <g transform="rotate(26 240 175)">
          {points.map((p, i) => (
            <g key={i} opacity={0.35 + (p.z + 1) * 0.3}>
              <line
                x1={p.x}
                x2={p.x2}
                y1={p.y}
                y2={p.y}
                stroke="url(#helix-stroke)"
                strokeWidth="2.4"
              />
              {i < points.length - 1 && (
                <>
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={points[i + 1].x}
                    y2={points[i + 1].y}
                    stroke="#bac5a3"
                    strokeWidth="2.4"
                  />
                  <line
                    x1={p.x2}
                    y1={p.y}
                    x2={points[i + 1].x2}
                    y2={points[i + 1].y}
                    stroke="#b28764"
                    strokeWidth="2.4"
                  />
                </>
              )}
              <circle cx={p.x} cy={p.y} r={5 + (p.z + 1) * 1.2} fill="url(#helix-dot)" />
              <circle
                cx={p.x2}
                cy={p.y}
                r={6 - p.z}
                fill={i % 4 === 0 ? "#C69570" : "url(#helix-dot)"}
              />
            </g>
          ))}
        </g>
        <g className="dna-label">
          <circle cx="96" cy="102" r="3" fill="#b87950" />
          <path d="M96 102h44l25 27" stroke="#a7b193" strokeOpacity=".5" fill="none" />
          <text x="60" y="87" fill="#d8dfca" fontSize="10" letterSpacing="1.2">
            EXPERIENCE
          </text>
          <circle cx="362" cy="246" r="3" fill="#b87950" />
          <path d="M362 246h-35l-27-27" stroke="#a7b193" strokeOpacity=".5" fill="none" />
          <text x="329" y="269" fill="#d8dfca" fontSize="10" letterSpacing="1.2">
            OPPORTUNITY
          </text>
        </g>
      </svg>
    </div>
  );
}
export function CheckItem({
  checked,
  children,
  onClick,
}: {
  checked: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className={`check-item ${checked ? "checked" : ""}`} onClick={onClick}>
      <span className="checkbox">{checked && <Check size={13} />}</span>
      {children}
      <ChevronRight size={16} />
    </button>
  );
}
export function Toast() {
  const { message } = useStore();
  return message ? (
    <div role="status" className="toast">
      <Check size={17} />
      {message}
    </div>
  ) : null;
}
