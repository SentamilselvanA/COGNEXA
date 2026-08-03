import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/learn': 'Learning Hub',
  '/learn/aptitude': 'Aptitude Practice',
  '/learn/coding': 'Coding Practice',
  '/learn/mcq': 'MCQ Practice',
  '/learn/assistant': 'AI Assistant',
  '/interview/setup': 'New Interview',
  '/history': 'Interview History',
  '/resume': 'Resume',
  '/profile': 'Profile',
  '/admin': 'Admin Panel',
};

export default function AppLayout() {
  const location = useLocation();
  const title = Object.entries(PAGE_TITLES).find(([path]) =>
    location.pathname === path || location.pathname.startsWith(path + '/')
  )?.[1] || 'Cognexa';

  return (
    <div className="min-h-screen gradient-bg grid-pattern text-white">
      <Sidebar />
      <main className="lg:pl-[248px] pt-16 lg:pt-0 min-h-screen transition-all duration-300">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="p-5 lg:p-8 max-w-7xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
