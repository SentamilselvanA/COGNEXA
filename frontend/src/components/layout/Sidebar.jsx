import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Mic, History,
  Shield, LogOut, Menu, X, Brain, ChevronRight, User,
  BookOpen, Code2, Cpu, Bot, GraduationCap, Zap, Flame
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-violet-400' },
      { path: '/learn', icon: GraduationCap, label: 'Learning Hub', color: 'text-cyan-400' },
    ],
  },
  {
    label: 'Practice',
    items: [
      { path: '/learn/aptitude', icon: BookOpen, label: 'Aptitude', color: 'text-blue-400' },
      { path: '/learn/coding', icon: Code2, label: 'Coding', color: 'text-emerald-400' },
      { path: '/learn/mcq', icon: Cpu, label: 'MCQ', color: 'text-purple-400' },
      { path: '/learn/assistant', icon: Bot, label: 'AI Assistant', color: 'text-amber-400' },
    ],
  },
  {
    label: 'Interviews',
    items: [
      { path: '/interview/setup', icon: Mic, label: 'New Interview', color: 'text-pink-400' },
      { path: '/history', icon: History, label: 'History', color: 'text-slate-400' },
      { path: '/resume', icon: FileText, label: 'Resume', color: 'text-orange-400' },
    ],
  },
  {
    label: 'Account',
    items: [
      { path: '/profile', icon: User, label: 'Profile', color: 'text-slate-400' },
    ],
  },
];

const LEVEL_COLORS = {
  Beginner: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Intermediate: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  Advanced: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  Expert: 'text-red-400 bg-red-500/10 border-red-500/20',
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const levelStyle = LEVEL_COLORS[user?.user_level] || LEVEL_COLORS.Beginner;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-5 py-5 flex-shrink-0 ${!collapsed ? 'border-b border-slate-800/80' : 'justify-center'}`}>
        <motion.div
          whileHover={{ rotate: 10, scale: 1.05 }}
          className="w-9 h-9 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/30"
        >
          <Brain size={18} className="text-white" />
        </motion.div>
        {!collapsed && (
          <div>
            <span className="font-bold text-lg gradient-text tracking-tight">Cognexa</span>
            <div className="text-[10px] text-slate-500 font-medium tracking-widest uppercase">AI Platform</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {navGroups.map(({ label, items }) => (
          <div key={label}>
            {!collapsed && (
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 mb-2">{label}</p>
            )}
            <div className="space-y-0.5">
              {items.map(({ path, icon: Icon, label: itemLabel, color }) => {
                const active = location.pathname === path ||
                  (path !== '/dashboard' && path !== '/learn' && location.pathname.startsWith(path));
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? itemLabel : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                      active ? 'nav-active text-white' : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/60'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    {active && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full"
                      />
                    )}
                    <Icon size={16} className={`flex-shrink-0 ${active ? color : ''}`} />
                    {!collapsed && (
                      <>
                        <span className="text-sm font-medium flex-1">{itemLabel}</span>
                        {active && <ChevronRight size={12} className="text-violet-400" />}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {user?.role === 'admin' && (
          <div>
            {!collapsed && <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 mb-2">Admin</p>}
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                location.pathname.startsWith('/admin')
                  ? 'nav-active text-white'
                  : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/60'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Shield size={16} className="flex-shrink-0 text-purple-400" />
              {!collapsed && <span className="text-sm font-medium">Admin Panel</span>}
            </Link>
          </div>
        )}
      </nav>

      {/* User Card */}
      <div className={`px-3 py-4 border-t border-slate-800/80 flex-shrink-0 ${collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'}`}>
        {!collapsed && (
          <div className="glass-light rounded-2xl p-3 mb-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-md">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${levelStyle}`}>
                    {user?.user_level || 'Beginner'}
                  </span>
                  <span className="text-[10px] text-amber-400 flex items-center gap-0.5">
                    <Zap size={9} />{(user?.xp_points || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            {user?.xp_points > 0 && (
              <div className="mt-2.5">
                <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                  <span>XP Progress</span>
                  <span className="text-violet-400">{user.xp_points} XP</span>
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-700"
                    style={{ width: `${Math.min(100, (user.xp_points % 500) / 5)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {collapsed && (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/8 transition-all w-full ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={15} />
          {!collapsed && <span className="text-sm font-medium">Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 248 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="hidden lg:flex flex-col h-screen glass-dark fixed left-0 top-0 z-30 overflow-hidden"
        style={{ borderRight: '1px solid rgba(148,163,184,0.06)' }}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-5 right-3 w-6 h-6 rounded-lg bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-slate-500 hover:text-white transition-all z-10"
        >
          {collapsed ? <Menu size={13} /> : <X size={13} />}
        </button>
        <SidebarContent />
      </motion.aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 glass-dark px-4 py-3.5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(148,163,184,0.06)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-md">
            <Brain size={15} className="text-white" />
          </div>
          <span className="font-bold gradient-text tracking-tight">Cognexa</span>
        </div>
        <div className="flex items-center gap-2">
          {user?.xp_points > 0 && (
            <span className="text-xs text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
              <Zap size={11} />{user.xp_points}
            </span>
          )}
          <button
            onClick={() => setMobileOpen(true)}
            className="w-9 h-9 rounded-xl bg-slate-800/80 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 glass-dark z-50 lg:hidden"
              style={{ borderRight: '1px solid rgba(148,163,184,0.06)' }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
