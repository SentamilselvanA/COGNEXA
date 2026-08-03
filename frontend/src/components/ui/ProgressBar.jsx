export default function ProgressBar({ value, max = 100, color = 'primary', showLabel = false, size = 'md', animated = true }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  const tracks = {
    primary: 'from-violet-600 via-purple-500 to-cyan-500',
    green:   'from-emerald-500 to-teal-400',
    red:     'from-red-500 to-rose-400',
    yellow:  'from-amber-500 to-orange-400',
    cyan:    'from-cyan-500 to-blue-400',
    blue:    'from-blue-500 to-indigo-400',
  };

  const heights = { xs: 'h-1', sm: 'h-1.5', md: 'h-2', lg: 'h-3' };

  return (
    <div className="w-full">
      <div className={`w-full bg-slate-800/80 rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className={`${heights[size]} rounded-full bg-gradient-to-r ${tracks[color] || tracks.primary} ${animated ? 'transition-all duration-700 ease-out' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-slate-400 mt-1 block">{Math.round(pct)}%</span>
      )}
    </div>
  );
}

/* Circular progress ring */
export function RingProgress({ value, max = 100, size = 80, strokeWidth = 6, color = '#7c3aed', trackColor = 'rgba(148,163,184,0.1)', children }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ring-progress absolute">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
