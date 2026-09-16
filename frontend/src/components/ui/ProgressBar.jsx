export default function ProgressBar({ value, max = 100, color = 'primary', showLabel = false, size = 'md', animated = true }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  const tracks = {
    primary: 'from-[#B625D6] to-[#D946EF]',
    green:   'from-emerald-500 to-teal-500',
    red:     'from-red-500 to-rose-500',
    yellow:  'from-amber-500 to-orange-500',
    cyan:    'from-cyan-500 to-blue-500',
    blue:    'from-blue-600 to-indigo-600',
  };

  const heights = { xs: 'h-1', sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };

  return (
    <div className="w-full">
      <div className={`w-full bg-[#F4E8FF]/60 rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className={`${heights[size]} rounded-full bg-gradient-to-r ${tracks[color] || tracks.primary} ${animated ? 'transition-all duration-700 ease-out' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-[#5F6070] font-semibold mt-1 block">{Math.round(pct)}%</span>
      )}
    </div>
  );
}

/* Clean Circular Progress Ring */
export function RingProgress({ value, max = 100, size = 90, strokeWidth = 7, color = '#B625D6', trackColor = '#F4E8FF', children }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90 absolute">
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
      <div className="relative z-10 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
