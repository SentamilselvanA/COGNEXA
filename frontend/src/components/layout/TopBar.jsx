import { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Zap, Flame, User, LogOut, ChevronDown, Shield, Brain, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const mainNavItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/learn', label: 'Learning' },
  { path: '/interview/setup', label: 'Practice' },
  { path: '/history', label: 'History' },
  { path: '/resume', label: 'Resume' },
];

export default function TopBar({ sidebarWidth }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header
      className="fixed top-0 right-0 z-30 h-16 bg-white/98 backdrop-blur-md border-b border-[#E9E7EF] px-5 flex items-center justify-between transition-all duration-300"
      style={{ left: `${sidebarWidth}px`, boxShadow: '0 1px 0 #E9E7EF' }}
    >
      {/* Mobile menu button */}
      <button
        className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#5F6070] transition-all cursor-pointer mr-3"
        onClick={() => window.__openMobileNav?.()}
        aria-label="Open navigation"
      >
        <Menu size={16} />
      </button>

      {/* Desktop Nav Links */}
      <nav className="hidden md:flex items-center gap-1 flex-1">
        {mainNavItems.map(({ path, label }) => {
          const active = location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path));
          return (
            <Link
              key={path}
              to={path}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#F4E8FF] text-[#B625D6]'
                  : 'text-[#5F6070] hover:text-[#151522] hover:bg-[#F8F8FB]'
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* XP + Streak */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/60 px-2.5 py-1 rounded-xl text-xs text-amber-700 font-semibold">
            <Flame size={12} className="text-amber-500" />
            <span>{user?.practice_streak || 0}d</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#F4E8FF] border border-purple-200/60 px-2.5 py-1 rounded-xl text-xs text-[#B625D6] font-semibold">
            <Zap size={12} className="text-[#B625D6]" />
            <span>{(user?.xp_points || 0).toLocaleString()} XP</span>
          </div>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggle}
          className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 border border-[#E9E7EF] flex items-center justify-center text-[#5F6070] hover:text-[#151522] transition-all cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#F8F8FB] transition-all border border-transparent hover:border-[#E9E7EF] cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-[#B625D6] flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <span className="text-xs font-bold text-[#151522] hidden md:inline truncate max-w-[90px]">{user?.name}</span>
            <ChevronDown size={13} className="text-[#8A8B98]" />
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-52 bg-white rounded-2xl p-2 z-40 border border-[#E9E7EF] shadow-xl"
                >
                  <div className="px-3 py-2.5 border-b border-[#E9E7EF] mb-1">
                    <p className="text-xs font-bold text-[#151522] truncate">{user?.name}</p>
                    <p className="text-[11px] text-[#8A8B98] truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#5F6070] hover:text-[#151522] hover:bg-[#F8F8FB] rounded-xl transition-all"
                  >
                    <User size={13} className="text-[#B625D6]" /> Profile & Settings
                  </Link>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#5F6070] hover:text-[#151522] hover:bg-[#F8F8FB] rounded-xl transition-all"
                    >
                      <Shield size={13} className="text-purple-600" /> Admin Dashboard
                    </Link>
                  )}
                  <div className="my-1 border-t border-[#E9E7EF]" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-all w-full text-left cursor-pointer"
                  >
                    <LogOut size={13} /> Sign Out
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
