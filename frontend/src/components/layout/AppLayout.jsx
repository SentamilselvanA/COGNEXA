import { Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout() {
  const location = useLocation();
  const [sidebarWidth, setSidebarWidth] = useState(240);

  useEffect(() => {
    const handler = (e) => setSidebarWidth(e.detail?.width || 240);
    window.addEventListener('sidebar-resize', handler);
    return () => window.removeEventListener('sidebar-resize', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#151522]">
      <Sidebar onWidthChange={(w) => setSidebarWidth(w)} />
      <TopBar sidebarWidth={sidebarWidth} />
      <main
        className="pt-16 lg:pt-20 min-h-screen transition-all duration-300"
        style={{ paddingLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? `${sidebarWidth}px` : 0 }}
      >
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="p-4 sm:p-6 lg:p-8 max-w-[1360px] mx-auto space-y-6"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
