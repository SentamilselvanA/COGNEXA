import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = false, ...props }) {
  const base = 'glass rounded-2xl p-6';
  if (hover) {
    return (
      <motion.div
        whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(99,102,241,0.15)' }}
        transition={{ duration: 0.2 }}
        className={`${base} cursor-pointer ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <div className={`${base} ${className}`} {...props}>
      {children}
    </div>
  );
}
