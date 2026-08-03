import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mic, TrendingUp, Target, Flame, Clock, CheckCircle,
  ArrowRight, Plus, BarChart2, Zap, BookOpen, Code2, Cpu
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar, { RingProgress } from '../../components/ui/ProgressBar';
import { SkeletonCard } from '../../components/ui/Skeleton';

const stagger = { visible: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4,0,0.2,1] } } };

const difficultyColor = { Easy: 'green', Medium: 'yellow', Hard: 'red' };
const statusColor = { completed: 'green', active: 'cyan', pending: 'gray' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-dark rounded-xl px-3 py-2 text-xs border border-slate-700/60">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-violet-300 font-semibold">{parseFloat(payload[0]?.value || 0).toFixed(1)}/10</p>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2"><SkeletonCard /></div>
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentSessions = data?.recentSessions || [];
  const weeklyPerformance = data?.weeklyPerformance || [];
  const profileCompletion = data?.user?.profileCompletion || 0;

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">

      {/* Hero Welcome Banner */}
      <motion.div variants={fadeUp} className="relative rounded-3xl overflow-hidden card-shadow" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(30,41,59,0.9) 50%, rgba(6,182,212,0.08) 100%)', border: '1px solid rgba(124,58,237,0.2)' }}>
        <div className="absolute inset-0 grid-pattern opacity-30" />
        <div className="relative p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-violet-500/30 flex-shrink-0">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Welcome back, {user?.name?.split(' ')[0]}! 👋
                </h1>
                <p className="text-slate-400 text-sm mt-0.5">Ready to ace your next interview?</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl">
                <Flame size={14} className="text-amber-400" />
                <span className="text-amber-300 text-sm font-semibold">{stats.practiceStreak || 0} day streak</span>
              </div>
              <Link to="/interview/setup" className="btn-primary inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold text-sm">
                <Plus size={15} /> New Interview
              </Link>
            </div>
          </div>

          {/* Profile Completion */}
          <div className="mt-5 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-400 font-medium">Profile Completion</span>
                <span className="text-violet-300 font-bold">{profileCompletion}%</span>
              </div>
              <ProgressBar value={profileCompletion} size="sm" />
            </div>
            {profileCompletion < 100 && (
              <Link to="/profile" className="text-xs text-violet-400 hover:text-violet-300 transition-colors whitespace-nowrap font-medium">
                Complete profile →
              </Link>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Mic, label: 'Total Sessions', value: stats.totalSessions || 0, color: 'text-blue-400', bg: 'from-blue-500/15 to-blue-500/5', border: 'border-blue-500/15', ring: '#3b82f6' },
          { icon: CheckCircle, label: 'Completed', value: stats.completedSessions || 0, color: 'text-emerald-400', bg: 'from-emerald-500/15 to-emerald-500/5', border: 'border-emerald-500/15', ring: '#22c55e' },
          { icon: TrendingUp, label: 'Avg Score', value: `${stats.avgScore || 0}/10`, color: 'text-violet-400', bg: 'from-violet-500/15 to-violet-500/5', border: 'border-violet-500/15', ring: '#7c3aed' },
          { icon: Flame, label: 'Practice Streak', value: `${stats.practiceStreak || 0}d`, color: 'text-amber-400', bg: 'from-amber-500/15 to-amber-500/5', border: 'border-amber-500/15', ring: '#f59e0b' },
        ].map(({ icon: Icon, label, value, color, bg, border, ring }) => (
          <motion.div key={label} variants={fadeUp}>
            <div className={`glass rounded-2xl p-5 card-shadow border ${border} bg-gradient-to-br ${bg} relative overflow-hidden group hover:scale-[1.02] transition-transform duration-200`}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${bg} border ${border} flex items-center justify-center`}>
                  <Icon size={18} className={color} />
                </div>
              </div>
              <p className={`text-2xl font-extrabold ${color} tracking-tight`}>{value}</p>
              <p className="text-slate-500 text-xs mt-1 font-medium">{label}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Weekly Performance Chart */}
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-white flex items-center gap-2 text-base">
                  <BarChart2 size={16} className="text-violet-400" /> Weekly Performance
                </h2>
                <p className="text-slate-500 text-xs mt-0.5">Average score over the last 7 days</p>
              </div>
            </div>
            {weeklyPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={weeklyPerformance}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => v?.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="avg_score" stroke="#7c3aed" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ fill: '#7c3aed', r: 4, strokeWidth: 2, stroke: '#1e293b' }} activeDot={{ r: 6, fill: '#a855f7' }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center">
                <BarChart2 size={36} className="text-slate-700 mb-3" />
                <p className="text-slate-500 text-sm font-medium">No data yet</p>
                <p className="text-slate-600 text-xs mt-1">Complete interviews to see your trend</p>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-bold text-white mb-4 text-base">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: '/interview/setup', icon: Mic, label: 'Start Interview', desc: 'AI-powered practice', color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
                { to: '/learn/aptitude', icon: BookOpen, label: 'Aptitude Practice', desc: 'Sharpen your skills', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
                { to: '/learn/coding', icon: Code2, label: 'Coding Problems', desc: 'DSA practice', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                { to: '/learn/mcq', icon: Cpu, label: 'MCQ Practice', desc: 'Technical concepts', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
                { to: '/history', icon: Clock, label: 'View History', desc: 'Past sessions', color: 'text-slate-400', bg: 'bg-slate-500/10 border-slate-500/20' },
              ].map(({ to, icon: Icon, label, desc, color, bg }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/60 transition-all group">
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${bg}`}>
                    <Icon size={15} className={color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{label}</p>
                    <p className="text-xs text-slate-500">{desc}</p>
                  </div>
                  <ArrowRight size={13} className="text-slate-700 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" />
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Sessions */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-white text-base">Recent Sessions</h2>
              <p className="text-slate-500 text-xs mt-0.5">Your latest interview practice</p>
            </div>
            <Link to="/history" className="text-xs text-violet-400 hover:text-violet-300 transition-colors font-semibold flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/40 flex items-center justify-center mx-auto mb-4">
                <Mic size={28} className="text-slate-600" />
              </div>
              <p className="text-slate-400 font-medium text-sm">No interviews yet</p>
              <p className="text-slate-600 text-xs mt-1 mb-4">Start your first AI-powered interview</p>
              <Link to="/interview/setup" className="btn-primary inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-semibold text-sm">
                <Plus size={14} /> Start Interview
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((s, i) => (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/70 transition-all border border-slate-700/30 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                      <Mic size={15} className="text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{s.role}</p>
                      <p className="text-xs text-slate-500">{s.company || 'General'} · {new Date(s.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {s.total_score && (
                      <span className="text-sm font-bold text-violet-300">{parseFloat(s.total_score).toFixed(1)}<span className="text-slate-600 font-normal">/10</span></span>
                    )}
                    <Badge color={statusColor[s.status] || 'gray'} size="xs">{s.status}</Badge>
                    {s.difficulty && <Badge color={difficultyColor[s.difficulty] || 'gray'} size="xs">{s.difficulty}</Badge>}
                    {s.status === 'completed' && (
                      <Link to={`/interview/${s.id}/results`} className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight size={13} className="text-violet-400" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
