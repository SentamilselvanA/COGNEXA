import { motion } from 'framer-motion';

const variants = {
  primary: 'btn-primary text-white font-semibold',
  secondary: 'bg-white hover:bg-slate-50 text-[#151522] border border-[#E9E7EF] hover:border-[#D8D6E2] shadow-xs',
  danger: 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 shadow-xs',
  ghost: 'hover:bg-slate-100 text-[#5F6070] hover:text-[#151522]',
  outline: 'border border-[#B625D6] text-[#B625D6] hover:bg-[#F4E8FF] shadow-xs',
  success: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-xs',
  glow: 'btn-primary text-white font-semibold',
};

const sizes = {
  xs: 'px-2.5 py-1 text-xs rounded-lg',
  sm: 'px-3.5 py-1.5 text-sm rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3 text-base rounded-xl',
  xl: 'px-9 py-3.5 text-lg rounded-xl',
};

export default function Button({ children, variant = 'primary', size = 'md', loading, className = '', ...props }) {
  return (
    <motion.button
      whileHover={{ scale: 1.01, y: -1 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none select-none ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </motion.button>
  );
}
