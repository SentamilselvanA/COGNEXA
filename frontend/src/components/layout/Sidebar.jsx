import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Mic, History, Settings,
  Shield, LogOut, Menu, X, Brain, ChevronRight, User,
  BookOpen, Code2, Cpu, Bot, GraduationCap, Trophy
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
  {
    label: 'Main',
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
      { path: '/learn/mcq', icon: Cpu, label: 'MCQ' },
      { path: '/learn/assistant', icon: Bot, label: 'AI Assistant' },
    ],
  },
  {
    label: 'Interviews',
    items: [
      { path: '/interview/setup', icon: Mic, label: 'New Interview' },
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

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center flex-shrink-0">
          <Brain size={20} className="text-white" />
        </div>
        {!collapsed && <span className="font-bold text-lg gradient-text">Cognexa</span>}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 px-3 py-4 space-y-4">
        {navGroups.map(({ label, items }) => (
          <div key={label}>
            {!collapsed && (
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-1">{label}</p>
            )}
            <div className="space-y-0.5">
              {items.map(({ path, icon: Icon, label: itemLabel }) => {
                const active = location.pathname === path || (path !== '/dashboard' && path !== '/learn' && location.pathname.startsWith(path));
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                      active
                        ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={17} className="flex-shrink-0" />
                    {!collapsed && <span className="text-sm font-medium">{itemLabel}</span>}
                    {!collapsed && active && <ChevronRight size={13} className="ml-auto" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {user?.role === 'admin' && (
          <div>
            {!collapsed && <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider px-3 mb-1">Admin</p>}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                location.pathname.startsWith('/admin')
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Shield size={17} className="flex-shrink-0" />
              {!collapsed && <span className="text-sm font-medium">Admin Panel</span>}
            </Link>
          </div>
        )}
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1 flex-shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.user_level || 'Beginner'}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all w-full"
        >
          <LogOut size={17} />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.2 }}
        className="hidden lg:flex flex-col h-screen glass-dark border-r border-white/10 fixed left-0 top-0 z-30 overflow-hidden"
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-4 right-3 text-gray-400 hover:text-white transition-colors z-10"
        >
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
        <SidebarContent />
      </motion.aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 glass-dark border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center">
            <Brain size={16} className="text-white" />
          </div>
          <span className="font-bold gradient-text">Cognexa</span>
        </div>
        <button onClick={() => setMobileOpen(true)} className="text-gray-400 hover:text-white">
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-64 glass-dark border-r border-white/10 z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
