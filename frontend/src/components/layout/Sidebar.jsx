import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Mic, History,
  Shield, LogOut, Menu, X, Brain, User,
  BookOpen, Code2, Cpu, Bot, GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/learn', icon: GraduationCap, label: 'Learning Hub' },
    ],
  },
  {
    label: 'Practice',
    items: [
      { path: '/learn/aptitude', icon: BookOpen, label: 'Aptitude' },
      { path: '/learn/coding', icon: Code2, label: 'Coding' },
      { path: '/learn/mcq', icon: Cpu, label: 'Technical MCQs' },
      { path: '/learn/assistant', icon: Bot, label: 'AI Mentor' },
    ],
  },
  {
    label: 'Interviews',
    items: [
      { path: '/interview/setup', icon: Mic, label: 'Mock Interview' },
      { path: '/history', icon: History, label: 'History' },
      { path: '/resume', icon: FileText, label: 'Resume' },
    ],
  },
  {
    label: 'Account',
    items: [
      { path: '/profile', icon: User, label: 'Profile' },
    ],
  },
];

const LEVEL_COLORS = {
  Beginner: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  Intermediate: 'text-amber-700 bg-amber-50 border-amber-200',
  Advanced: 'text-orange-700 bg-orange-50 border-orange-200',
  Expert: 'text-purple-700 bg-purple-50 border-purple-200',
};

export default function Sidebar({ onWidthChange }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const handleCollapse = (val) => {
    setCollapsed(val);
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      onWidthChange?.(val ? 68 : 240);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      onWidthChange?.(240);
    }
    const handleResize = () => {
      if (window.innerWidth < 1024) onWidthChange?.(0);
      else onWidthChange?.(collapsed ? 68 : 240);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [collapsed]);

  // Expose mobile toggle globally for TopBar
  useEffect(() => {
    window.__openMobileNav = () => setMobileOpen(true);
    return () => { delete window.__openMobileNav; };
  }, []);

  const levelStyle = LEVEL_COLORS[user?.user_level] || LEVEL_COLORS.Beginner;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#E9E7EF]">
      {/* Brand */}
      <div className={`flex items-center gap-3 px-5 py-5 flex-shrink-0 border-b border-[#E9E7EF] ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-[#B625D6] flex items-center justify-center flex-shrink-0 text-white shadow-sm">
          <Brain size={17} />
        </div>
        {!collapsed && (
          <div>
            <span className="font-extrabold text-base text-[#151522] tracking-tight leading-none block">Cognexa</span>
            <span className="text-[10px] text-[#8A8B98] font-medium">AI Interview Prep</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
        {navGroups.map(({ label, items }) => (
          <div key={label}>
            {!collapsed && (
              <p className="text-[10px] font-bold text-[#8A8B98] uppercase tracking-widest px-3 mb-2">{label}</p>
            )}
            <div className="space-y-0.5">
              {items.map(({ path, icon: Icon, label: itemLabel }) => {
                const active = location.pathname === path ||
                  (path !== '/dashboard' && path !== '/learn' && location.pathname.startsWith(path));
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? itemLabel : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group ${
                      active
                        ? 'bg-[#F4E8FF] text-[#B625D6] font-semibold'
                        : 'text-[#5F6070] hover:text-[#151522] hover:bg-[#F8F8FB]'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    <Icon size={16} className={`flex-shrink-0 ${active ? 'text-[#B625D6]' : 'text-[#8A8B98] group-hover:text-[#5F6070]'}`} />
                    {!collapsed && <span className="text-xs font-semibold">{itemLabel}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {user?.role === 'admin' && (
          <div>
            {!collapsed && <p className="text-[10px] font-bold text-[#8A8B98] uppercase tracking-widest px-3 mb-2">Admin</p>}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                location.pathname.startsWith('/admin')
                  ? 'bg-[#F4E8FF] text-[#B625D6] font-semibold'
                  : 'text-[#5F6070] hover:text-[#151522] hover:bg-[#F8F8FB]'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Shield size={16} className="flex-shrink-0 text-[#8A8B98]" />
              {!collapsed && <span className="text-xs font-semibold">Admin Panel</span>}
            </Link>
          </div>
        )}
      </nav>

      {/* User Footer */}
      <div className={`px-3 py-4 border-t border-[#E9E7EF] flex-shrink-0 ${collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'}`}>
        {!collapsed && (
          <div className="bg-[#FAFAFC] rounded-xl p-3 border border-[#E9E7EF]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#B625D6] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#151522] truncate">{user?.name}</p>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${levelStyle}`}>
                  {user?.user_level || 'Beginner'}
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#5F6070] hover:text-red-600 hover:bg-red-50 transition-all w-full cursor-pointer ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={14} />
          {!collapsed && <span className="text-xs font-semibold">Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 240 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="hidden lg:flex flex-col h-screen fixed left-0 top-0 z-30 overflow-hidden"
      >
        <button
          onClick={() => handleCollapse(!collapsed)}
          className="absolute top-5 right-3 w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#5F6070] hover:text-[#151522] transition-all z-10 cursor-pointer"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu size={12} /> : <X size={12} />}
        </button>
        <SidebarContent />
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-white z-50 lg:hidden shadow-xl"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
