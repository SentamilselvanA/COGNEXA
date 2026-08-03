import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, icon: Icon, hint, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-slate-300 tracking-wide">{label}</label>
    )}
    <div className="relative group">
      {Icon && (
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-violet-400 transition-colors">
          <Icon size={15} />
        </div>
      )}
      <input
        ref={ref}
        className={`input-field w-full rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm ${Icon ? 'pl-10' : ''} ${error ? '!border-red-500/60 !shadow-[0_0_0_3px_rgba(239,68,68,0.1)]' : ''} ${className}`}
        {...props}
      />
    </div>
    {error && (
      <p className="text-xs text-red-400 flex items-center gap-1">
        <span className="w-1 h-1 rounded-full bg-red-400 inline-block" />
        {error}
      </p>
    )}
    {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
