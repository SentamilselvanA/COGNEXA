import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = false, glow = false, ...props }) {
  const base = `glass rounded-2xl p-6 card-shadow relative overflow-hidden`;

  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -3, boxShadow: '0 4px 12px rgba(0,0,0,0.4), 0 20px 48px rgba(0,0,0,0.3), 0 0 0 1px rgba(124,58,237,0.2), 0 0 40px rgba(124,58,237,0.1)' }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`${base} cursor-pointer ${glow ? 'glow-purple' : ''} ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${base} ${glow ? 'glow-purple' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
}
