export default function Badge({ children, color = 'primary', size = 'sm', dot = false, pulse = false }) {
  const colors = {
    primary: 'bg-[#F4E8FF] text-[#B625D6] border-purple-200/50',
    green:   'bg-emerald-50 text-emerald-700 border-emerald-200/60',
    red:     'bg-red-50 text-red-700 border-red-200/60',
    yellow:  'bg-amber-50 text-amber-700 border-amber-200/60',
    blue:    'bg-blue-50 text-blue-700 border-blue-200/60',
    purple:  'bg-[#FCE7F8] text-[#D946EF] border-pink-200/60',
    gray:    'bg-slate-100 text-[#5F6070] border-slate-200',
    cyan:    'bg-cyan-50 text-cyan-700 border-cyan-200',
    orange:  'bg-orange-50 text-orange-700 border-orange-200',
  };

  const dotColors = {
    primary: 'bg-[#B625D6]',
    green:   'bg-emerald-600',
    red:     'bg-red-600',
    yellow:  'bg-amber-600',
    blue:    'bg-blue-600',
    purple:  'bg-[#D946EF]',
    gray:    'bg-slate-500',
    cyan:    'bg-cyan-600',
    orange:  'bg-orange-600',
  };

  const sizes = {
    xs: 'px-2 py-0.5 text-[11px] rounded-md gap-1',
    sm: 'px-2.5 py-0.5 text-xs rounded-lg gap-1.5',
    md: 'px-3 py-1 text-xs font-semibold rounded-xl gap-2',
  };

  return (
    <span className={`inline-flex items-center font-semibold border ${colors[color] || colors.primary} ${sizes[size] || sizes.sm}`}>
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[color] || 'bg-[#B625D6]'} ${pulse ? 'animate-pulse' : ''}`} />
      )}
      {children}
    </span>
  );
}
