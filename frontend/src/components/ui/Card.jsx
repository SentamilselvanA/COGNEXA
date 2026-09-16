import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = false, topGradient = false, ...props }) {
  const base = `bg-white rounded-2xl p-6 border border-[#E9E7EF] shadow-xs relative overflow-hidden transition-all duration-250`;

  const topLine = topGradient ? (
    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B625D6] to-[#D946EF]" />
  ) : null;

  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -3, boxShadow: '0 12px 24px -4px rgba(21, 21, 34, 0.08)' }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`${base} cursor-pointer ${className}`}
        {...props}
      >
        {topLine}
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${base} ${className}`} {...props}>
      {topLine}
      {children}
    </div>
  );
}
