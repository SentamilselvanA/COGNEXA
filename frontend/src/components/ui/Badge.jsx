export default function Badge({ children, color = 'primary', size = 'sm' }) {
  const colors = {
    primary: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
    green:   'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
    red:     'bg-red-500/15 text-red-300 border-red-500/25',
    yellow:  'bg-amber-500/15 text-amber-300 border-amber-500/25',
    blue:    'bg-blue-500/15 text-blue-300 border-blue-500/25',
    purple:  'bg-purple-500/15 text-purple-300 border-purple-500/25',
    gray:    'bg-slate-500/15 text-slate-400 border-slate-500/20',
    cyan:    'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
    orange:  'bg-orange-500/15 text-orange-300 border-orange-500/25',
  };
  const sizes = {
    xs: 'px-2 py-0.5 text-[10px] rounded-md',
    sm: 'px-2.5 py-0.5 text-xs rounded-lg',
    md: 'px-3 py-1 text-sm rounded-xl',
  };
  return (
    <span className={`inline-flex items-center font-medium border tracking-wide ${colors[color]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
