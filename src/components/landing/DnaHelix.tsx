export function DnaHelix({ className = '' }: { className?: string }) {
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
      className={className}
      role="img"
      aria-label="Double helix visualization linking military experience to civilian opportunity"
    >
      <svg viewBox="0 0 480 350" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="helix-stroke" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#7ea4ff" />
            <stop offset=".5" stopColor="#3a63d8" />
            <stop offset="1" stopColor="#b79cff" />
          </linearGradient>
          <radialGradient id="helix-dot">
            <stop stopColor="#eef2ff" />
            <stop offset=".55" stopColor="#8fb8ff" />
            <stop offset="1" stopColor="#3a2f6e" />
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
                    stroke="#7d86c9"
                    strokeWidth="2.4"
                  />
                  <line
                    x1={p.x2}
                    y1={p.y}
                    x2={points[i + 1].x2}
                    y2={points[i + 1].y}
                    stroke="#b79cff"
                    strokeWidth="2.4"
                  />
                </>
              )}
              <circle cx={p.x} cy={p.y} r={5 + (p.z + 1) * 1.2} fill="url(#helix-dot)" />
              <circle
                cx={p.x2}
                cy={p.y}
                r={6 - p.z}
                fill={i % 4 === 0 ? '#b79cff' : 'url(#helix-dot)'}
              />
            </g>
          ))}
        </g>
        <g>
          <circle cx="96" cy="102" r="3" fill="#9fd0ff" />
          <path d="M96 102h44l25 27" stroke="#7d86c9" strokeOpacity=".5" fill="none" />
          <text x="60" y="87" fill="#8f86c4" fontSize="10" letterSpacing="1.2">
            EXPERIENCE
          </text>
          <circle cx="362" cy="246" r="3" fill="#9fd0ff" />
          <path d="M362 246h-35l-27-27" stroke="#7d86c9" strokeOpacity=".5" fill="none" />
          <text x="329" y="269" fill="#8f86c4" fontSize="10" letterSpacing="1.2">
            OPPORTUNITY
          </text>
        </g>
      </svg>
    </div>
  );
}
