import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain, Flame, Trophy, Target, Zap, BookOpen, Code2, Cpu,
  Bot, TrendingUp, Star, ChevronRight, CheckCircle, Building2,
  BarChart2, Award, Mic
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar, { RingProgress } from '../../components/ui/ProgressBar';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

const stagger = { visible: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4,0,0.2,1] } } };

const LEVEL_STYLES = {
  Beginner:     { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', ring: '#22c55e' },
  Intermediate: { text: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/25',   ring: '#f59e0b' },
  Advanced:     { text: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/25',  ring: '#f97316' },
  Expert:       { text: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/25',     ring: '#ef4444' },
};

const BADGE_ICONS = {
  assessment_complete: '🎯', first_interview: '🎤', streak_7: '🔥',
  streak_30: '⚡', problems_10: '💻', problems_50: '🏆', mcq_master: '🧠',
};

const readinessGradient = (s) => s >= 80 ? '#22c55e' : s >= 60 ? '#f59e0b' : s >= 40 ? '#f97316' : '#ef4444';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-dark rounded-xl px-3 py-2 text-xs border border-slate-700/60">
      <p className="text-slate-400 mb-1">{label?.slice(5)}</p>
      <p className="text-violet-300 font-semibold">{parseFloat(payload[0]?.value || 0).toFixed(1)}%</p>
    </div>
  );
};

export default function LearningDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/learn'),
      api.get('/learn/companies'),
      api.get('/learn/leaderboard'),
    ]).then(([d, c, l]) => {
      setData(d.data);
      setCompanies(c.data);
      setLeaderboard(l.data);
    }).catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const setTargetCompany = async (company) => {
    try {
      await api.put('/learn/preferences', { company, preferredLanguage: data?.user?.preferred_language || 'JavaScript' });
      setData((prev) => ({ ...prev, user: { ...prev.user, target_company: company } }));
      toast.success(`Target set to ${company}`);
    } catch { toast.error('Failed to update'); }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  const { user: userData, progress, achievements, dailyTasks, weeklyPerformance } = data;
  const level = userData?.user_level || 'Beginner';
  const levelStyle = LEVEL_STYLES[level] || LEVEL_STYLES.Beginner;
  const xp = userData?.xp_points || 0;
  const readiness = userData?.readiness || userData?.interview_readiness || 0;
  const tasks = dailyTasks?.tasks || {};

  const radarData = [
    { subject: 'Aptitude', score: parseFloat(progress?.aptitudeScore || 0) },
    { subject: 'Coding', score: parseFloat(progress?.codingScore || 0) },
    { subject: 'MCQ', score: parseFloat(progress?.mcqScore || 0) },
    { subject: 'Interview', score: parseFloat(progress?.interviewScore || 0) },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">

      {/* Hero */}
      <motion.div variants={fadeUp} className="relative rounded-3xl overflow-hidden card-shadow" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(15,23,42,0.95) 60%, rgba(6,182,212,0.08) 100%)', border: '1px solid rgba(124,58,237,0.2)' }}>
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <RingProgress value={readiness} size={72} strokeWidth={5} color={readinessGradient(readiness)}>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white text-xl font-black shadow-lg">
                    {userData?.name?.[0]?.toUpperCase()}
                  </div>
                </RingProgress>
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white tracking-tight">
                  {userData?.name?.split(' ')[0]}'s Learning Hub
                </h1>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${levelStyle.bg} ${levelStyle.text} ${levelStyle.border}`}>
                    {level}
                  </span>
                  <span className="text-xs text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
                    <Zap size={10} /> {xp.toLocaleString()} XP
                  </span>
                  <span className="text-xs text-orange-400 flex items-center gap-1 bg-orange-500/10 px-2 py-1 rounded-lg border border-orange-500/20">
                    <Flame size={10} /> {progress?.current_streak || 0} day streak
                  </span>
                </div>
              </div>
            </div>

            {/* Readiness Ring */}
            <div className="flex items-center gap-6">
              <div className="text-center">
                <RingProgress value={readiness} size={90} strokeWidth={7} color={readinessGradient(readiness)}>
                  <div className="text-center">
                    <p className="text-xl font-extrabold text-white leading-none">{readiness}</p>
                    <p className="text-[9px] text-slate-500 font-medium">/100</p>
                  </div>
                </RingProgress>
                <p className="text-xs text-slate-400 mt-2 font-medium">Readiness</p>
              </div>
              <div className="hidden sm:block space-y-2">
                {radarData.map((d) => (
                  <div key={d.subject} className="flex items-center gap-2 min-w-[140px]">
                    <span className="text-xs text-slate-500 w-16">{d.subject}</span>
                    <div className="flex-1">
                      <ProgressBar value={d.score} size="xs" />
                    </div>
                    <span className="text-xs text-slate-400 w-8 text-right">{d.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Aptitude Score', value: `${progress?.aptitudeScore || 0}%`, color: 'text-blue-400', bg: 'from-blue-500/15 to-blue-500/5', border: 'border-blue-500/15', to: '/learn/aptitude' },
          { icon: Code2, label: 'Problems Solved', value: progress?.problems_solved || 0, color: 'text-emerald-400', bg: 'from-emerald-500/15 to-emerald-500/5', border: 'border-emerald-500/15', to: '/learn/coding' },
          { icon: Cpu, label: 'MCQ Score', value: `${progress?.mcqScore || 0}%`, color: 'text-purple-400', bg: 'from-purple-500/15 to-purple-500/5', border: 'border-purple-500/15', to: '/learn/mcq' },
          { icon: Trophy, label: 'Total Sessions', value: progress?.total_sessions || 0, color: 'text-amber-400', bg: 'from-amber-500/15 to-amber-500/5', border: 'border-amber-500/15', to: '/history' },
        ].map(({ icon: Icon, label, value, color, bg, border, to }) => (
          <motion.div key={label} variants={fadeUp}>
            <Link to={to}>
              <div className={`glass rounded-2xl p-5 card-shadow border ${border} bg-gradient-to-br ${bg} hover:scale-[1.02] transition-transform duration-200 cursor-pointer`}>
                <div className={`w-9 h-9 rounded-xl border ${border} flex items-center justify-center mb-3`}>
                  <Icon size={17} className={color} />
                </div>
                <p className={`text-2xl font-extrabold ${color} tracking-tight`}>{value}</p>
                <p className="text-slate-500 text-xs mt-1 font-medium">{label}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Plan */}
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-bold text-white flex items-center gap-2 text-base">
                  <Target size={16} className="text-violet-400" /> Today's Practice Plan
                </h2>
                <p className="text-slate-500 text-xs mt-0.5">Personalized for {level} level</p>
              </div>
              <Badge color="primary" size="sm">{level}</Badge>
            </div>
            <div className="space-y-2.5">
              {[
                tasks.aptitude && { to: '/learn/aptitude', icon: BookOpen, label: 'Aptitude Practice', desc: `${tasks.aptitude.count} questions · ${tasks.aptitude.sections?.slice(0,2).join(', ')}`, color: 'text-blue-400', bg: 'bg-blue-500/8 border-blue-500/20 hover:bg-blue-500/15' },
                tasks.coding && { to: '/learn/coding', icon: Code2, label: 'Coding Problems', desc: `${tasks.coding.count} ${tasks.coding.difficulty} problems · ${tasks.coding.topics?.slice(0,2).join(', ')}`, color: 'text-emerald-400', bg: 'bg-emerald-500/8 border-emerald-500/20 hover:bg-emerald-500/15' },
                tasks.mcq && { to: '/learn/mcq', icon: Cpu, label: 'Technical MCQs', desc: `${tasks.mcq.count} questions · ${tasks.mcq.type}`, color: 'text-purple-400', bg: 'bg-purple-500/8 border-purple-500/20 hover:bg-purple-500/15' },
                tasks.mockInterview && { to: '/interview/setup', icon: Mic, label: 'Full Mock Interview', desc: 'AI-powered · Company-specific', color: 'text-violet-400', bg: 'bg-violet-500/8 border-violet-500/20 hover:bg-violet-500/15' },
                { to: '/learn/assistant', icon: Bot, label: 'AI Learning Assistant', desc: 'Ask doubts, get explanations', color: 'text-amber-400', bg: 'bg-amber-500/8 border-amber-500/20 hover:bg-amber-500/15' },
              ].filter(Boolean).map(({ to, icon: Icon, label, desc, color, bg }) => (
                <Link key={to} to={to} className={`flex items-center justify-between p-3.5 rounded-xl border transition-all group ${bg}`}>
                  <div className="flex items-center gap-3">
                    <Icon size={17} className={color} />
                    <div>
                      <p className="text-sm font-semibold text-white">{label}</p>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all" />
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Skill Radar */}
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-bold text-white mb-4 flex items-center gap-2 text-base">
              <BarChart2 size={16} className="text-violet-400" /> Skill Radar
            </h2>
            <ResponsiveContainer width="100%" height={190}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-1">
              {radarData.map((d) => (
                <div key={d.subject}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 font-medium">{d.subject}</span>
                    <span className="text-white font-semibold">{d.score}%</span>
                  </div>
                  <ProgressBar value={d.score} size="xs" />
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Chart */}
        {weeklyPerformance?.length > 0 && (
          <motion.div variants={fadeUp}>
            <Card>
              <h2 className="font-bold text-white mb-4 flex items-center gap-2 text-base">
                <TrendingUp size={16} className="text-violet-400" /> Weekly Performance
              </h2>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={weeklyPerformance}>
                  <defs>
                    <linearGradient id="learnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => v?.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="avg_score" stroke="#7c3aed" strokeWidth={2} fill="url(#learnGrad)" dot={{ fill: '#7c3aed', r: 3, stroke: '#1e293b', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        )}

        {/* Target Company */}
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-bold text-white mb-4 flex items-center gap-2 text-base">
              <Building2 size={16} className="text-violet-400" /> Target Company
            </h2>
            {userData?.target_company && (
              <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                <Star size={13} className="text-amber-400" />
                <span className="text-violet-300 font-semibold text-sm">{userData.target_company}</span>
                <span className="text-xs text-slate-500 ml-auto">Current target</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {companies.map((c) => (
                <button
                  key={c}
                  onClick={() => setTargetCompany(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                    userData?.target_company === c
                      ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                      : 'bg-slate-800/60 border-slate-700/40 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Achievements */}
      {achievements?.length > 0 && (
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-bold text-white mb-5 flex items-center gap-2 text-base">
              <Award size={16} className="text-amber-400" /> Achievements
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {achievements.map((a) => (
                <motion.div
                  key={a.badge_key}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="text-center p-4 rounded-2xl bg-amber-500/5 border border-amber-500/15 cursor-default"
                >
                  <div className="text-3xl mb-2">{BADGE_ICONS[a.badge_key] || '🏅'}</div>
                  <p className="text-xs font-semibold text-white leading-tight">{a.badge_name}</p>
                  <p className="text-[10px] text-slate-600 mt-1">{new Date(a.earned_at).toLocaleDateString()}</p>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Leaderboard */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white flex items-center gap-2 text-base">
              <Trophy size={16} className="text-amber-400" /> Leaderboard
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setShowLeaderboard(!showLeaderboard)}>
              {showLeaderboard ? 'Hide' : 'Show Top 10'}
            </Button>
          </div>
          {showLeaderboard && (
            <div className="space-y-2">
              {leaderboard.slice(0, 10).map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all ${u.id === user?.id ? 'bg-violet-500/10 border border-violet-500/20' : 'bg-slate-800/40 border border-slate-700/30'}`}
                >
                  <span className={`text-sm font-black w-6 text-center ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-orange-400' : 'text-slate-600'}`}>
                    {i + 1}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600/50 to-cyan-500/50 flex items-center justify-center text-white font-bold text-sm">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{u.name} {u.id === user?.id && <span className="text-violet-400 text-xs">(You)</span>}</p>
                    <p className="text-xs text-slate-500">{u.user_level} · {u.current_streak || 0}d streak</p>
                  </div>
                  <span className="text-sm font-bold text-amber-400 flex items-center gap-1">
                    <Zap size={11} />{(u.xp_points || 0).toLocaleString()}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
