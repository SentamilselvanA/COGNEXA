import { forwardRef } from 'react';

const Input = forwardRef(({ label, error, icon: Icon, rightElement, hint, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5 w-full">
    {label && (
      <label className="text-xs font-bold text-[#151522] uppercase tracking-wider flex items-center justify-between">
        <span>{label}</span>
      </label>
    )}
    <div className="relative group">
      {Icon && (
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A8B98] group-focus-within:text-[#B625D6] transition-colors pointer-events-none">
          <Icon size={16} />
        </div>
      )}
      <input
        ref={ref}
        className={`input-field w-full rounded-xl px-4 py-3 text-[#151522] placeholder-[#8A8B98] text-sm transition-all duration-200 ${
          Icon ? 'pl-10' : ''
        } ${rightElement ? 'pr-11' : ''} ${
          error ? '!border-red-500 !shadow-[0_0_0_3px_rgba(220,38,38,0.1)]' : ''
        } ${className}`}
        {...props}
      />
      {rightElement && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-[#5F6070]">
          {rightElement}
        </div>
      )}
    </div>
    {error && (
      <p className="text-xs text-red-600 flex items-center gap-1.5 font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-red-600 inline-block flex-shrink-0" />
        {error}
      </p>
    )}
    {hint && !error && <p className="text-xs text-[#8A8B98] font-medium">{hint}</p>}
  </div>
));

Input.displayName = 'Input';
export default Input;
