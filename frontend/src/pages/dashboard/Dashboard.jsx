import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mic, TrendingUp, Flame, CheckCircle,
  ArrowRight, BarChart2, Zap, BookOpen, Code2, Cpu
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ProgressBar, { RingProgress } from '../../components/ui/ProgressBar';
import { SkeletonCard } from '../../components/ui/Skeleton';

const stagger = { visible: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } } };

const statusColor = { completed: 'green', active: 'cyan', pending: 'gray' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl p-3 text-xs border border-[#E9E7EF] shadow-md">
      <p className="text-[#8A8B98] mb-1 font-medium">{label}</p>
      <p className="text-[#B625D6] font-bold text-sm">
        {parseFloat(payload[0]?.value || 0).toFixed(1)} <span className="text-[#5F6070] font-normal text-xs">/ 10</span>
      </p>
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
  const readiness = stats.readinessScore || 0;
  const firstName = user?.name?.split(' ')[0] || 'there';

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">

      {/* ── Hero Welcome ── */}
      <motion.div variants={fadeUp}>
        <div className="relative bg-white rounded-3xl p-8 lg:p-10 border border-[#E9E7EF] shadow-sm overflow-hidden">
          {/* Subtle decorative orb */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#B625D6]/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#D946EF]/4 rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-sm font-bold text-[#B625D6]">{getGreeting()}, {firstName} 👋</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#151522] tracking-tight leading-[1.1]">
                Prepare Smarter.<br />
                <span className="text-[#B625D6]">Crack Your Next Interview.</span>
              </h1>
              <p className="text-base text-[#5F6070] leading-relaxed max-w-lg">
                Your personalized AI interview preparation workspace. Practice, improve, and track your progress every day.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap lg:flex-col lg:items-stretch">
              <Link to="/interview/setup">
                <Button size="lg" variant="primary" className="w-full">
                  <Mic size={18} /> Start AI Interview
                </Button>
              </Link>
              <Link to="/learn">
                <Button size="lg" variant="secondary" className="w-full">
                  View Learning Plan <ArrowRight size={16} />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Stats Grid ── */}
      <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: Mic, label: 'Interview Sessions', value: stats.totalSessions || 0, bg: 'bg-[#F4E8FF]', iconColor: 'text-[#B625D6]' },
          { icon: CheckCircle, label: 'Completed Rounds', value: stats.completedSessions || 0, bg: 'bg-[#ECFDF5]', iconColor: 'text-emerald-600' },
          { icon: TrendingUp, label: 'AI Readiness', value: `${readiness}%`, bg: 'bg-[#FCE7F8]', iconColor: 'text-[#D946EF]' },
          { icon: Flame, label: 'Practice Streak', value: `${stats.practiceStreak || 0} days`, bg: 'bg-[#FFFBEB]', iconColor: 'text-amber-600' },
        ].map(({ icon: Icon, label, value, bg, iconColor }) => (
          <motion.div key={label} variants={fadeUp}>
            <div className="bg-white rounded-2xl p-6 border border-[#E9E7EF] shadow-sm flex flex-col justify-between h-36 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon size={18} className={iconColor} />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#151522]">{value}</p>
                <p className="text-xs text-[#5F6070] font-medium mt-0.5">{label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Readiness + Chart ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* AI Readiness Card */}
        <motion.div variants={fadeUp} className="lg:col-span-1">
          <Card className="h-full flex flex-col">
            <div className="mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#B625D6]">AI EVALUATION</span>
              <h2 className="text-lg font-bold text-[#151522] mt-0.5">Readiness Score</h2>
            </div>

            <div className="flex items-center justify-center my-6">
              <RingProgress value={readiness} max={100} size={130} strokeWidth={9} color="#B625D6" trackColor="#F4E8FF">
                <span className="text-3xl font-black text-[#151522]">{readiness}%</span>
                <span className="text-[10px] text-[#5F6070] font-bold uppercase mt-0.5">Ready</span>
              </RingProgress>
            </div>

            <div className="space-y-3 flex-1">
              {[
                { label: 'Aptitude', value: 82 },
                { label: 'Coding', value: 76 },
                { label: 'MCQs', value: 80 },
                { label: 'Interviews', value: 74 },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#5F6070] font-medium">{item.label}</span>
                    <span className="text-[#151522] font-bold">{item.value}%</span>
                  </div>
                  <ProgressBar value={item.value} size="xs" color="primary" />
                </div>
              ))}
            </div>

            <Link to="/learn" className="mt-5 pt-4 border-t border-[#E9E7EF] block">
              <Button variant="outline" size="sm" className="w-full text-xs font-bold">
                View Detailed Analysis →
              </Button>
            </Link>
          </Card>
        </motion.div>

        {/* Performance Chart */}
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <Card className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-[#151522] text-base flex items-center gap-2">
                  <BarChart2 size={18} className="text-[#B625D6]" /> Weekly Score Trajectory
                </h2>
                <p className="text-xs text-[#5F6070] mt-0.5">Average score over the last 7 days</p>
              </div>
              <Badge color="primary" size="xs">Live</Badge>
            </div>

            {weeklyPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={weeklyPerformance}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B625D6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#B625D6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E7EF" />
                  <XAxis dataKey="date" tick={{ fill: '#8A8B98', fontSize: 11 }} tickFormatter={(v) => v?.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#8A8B98', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="avg_score" stroke="#B625D6" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ fill: '#B625D6', r: 4, strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 bg-[#FAFAFC] rounded-2xl border border-dashed border-[#E9E7EF]">
                <BarChart2 size={36} className="text-slate-300 mb-3" />
                <p className="text-[#5F6070] text-sm font-semibold">No sessions recorded this week</p>
                <p className="text-[#8A8B98] text-xs mt-1 mb-4">Complete your first mock interview to view trends</p>
                <Link to="/interview/setup">
                  <Button size="sm" variant="primary">Start Interview</Button>
                </Link>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* ── Quick Practice ── */}
      <motion.div variants={fadeUp}>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#151522]">Practice Your Skills</h2>
          <p className="text-sm text-[#5F6070] mt-0.5">Select a core track to begin personalized practice</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { to: '/interview/setup', icon: Mic, title: 'AI Mock Interview', desc: 'Practice realistic interviews with real-time AI evaluation.', btn: 'Start Practice →', bg: 'bg-[#F4E8FF]', color: 'text-[#B625D6]' },
            { to: '/learn/aptitude', icon: BookOpen, title: 'Aptitude Reasoning', desc: 'Quantitative and logical reasoning question sets.', btn: 'Practice →', bg: 'bg-[#EFF6FF]', color: 'text-blue-600' },
            { to: '/learn/coding', icon: Code2, title: 'Coding Challenges', desc: 'DSA and algorithm problem solving track.', btn: 'Solve Problems →', bg: 'bg-[#ECFDF5]', color: 'text-emerald-600' },
            { to: '/learn/mcq', icon: Cpu, title: 'Technical MCQs', desc: 'Strengthen CS fundamentals with adaptive MCQs.', btn: 'Practice →', bg: 'bg-[#FCE7F8]', color: 'text-[#D946EF]' },
          ].map(({ to, icon: Icon, title, desc, btn, bg, color }) => (
            <Link key={to} to={to} className="group">
              <motion.div
                whileHover={{ y: -3, boxShadow: '0 12px 24px -4px rgba(21,21,34,0.08)' }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl p-6 border border-[#E9E7EF] shadow-sm h-full flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mb-4`}>
                    <Icon size={22} className={color} />
                  </div>
                  <h3 className="font-bold text-[#151522] text-base mb-1.5 group-hover:text-[#B625D6] transition-colors">{title}</h3>
                  <p className="text-sm text-[#5F6070] leading-relaxed mb-4">{desc}</p>
                </div>
                <span className="text-xs font-bold text-[#B625D6] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  {btn}
                </span>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* ── Recent Sessions ── */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-[#151522] text-base">Recent Practice History</h2>
              <p className="text-xs text-[#5F6070] mt-0.5">Your past interview logs and scores</p>
            </div>
            <Link to="/history" className="text-xs text-[#B625D6] font-bold hover:underline flex items-center gap-1">
              View all →
            </Link>
          </div>

          {recentSessions.length === 0 ? (
            <div className="text-center py-12 bg-[#FAFAFC] rounded-2xl border border-dashed border-[#E9E7EF]">
              <Mic size={28} className="text-[#8A8B98] mx-auto mb-3" />
              <p className="text-sm font-bold text-[#151522]">No recent sessions found</p>
              <p className="text-xs text-[#5F6070] mt-1 mb-4">Launch your first AI mock interview</p>
              <Link to="/interview/setup">
                <Button size="sm" variant="primary">Start Practice Session</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-[#FAFAFC] border border-[#E9E7EF] hover:border-[#D8D6E2] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F4E8FF] flex items-center justify-center text-[#B625D6] flex-shrink-0">
                      <Mic size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#151522]">{s.role}</p>
                      <p className="text-xs text-[#5F6070]">{s.company || 'General Practice'} · {new Date(s.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.total_score && (
                      <span className="text-sm font-bold text-[#B625D6]">{parseFloat(s.total_score).toFixed(1)}/10</span>
                    )}
                    <Badge color={statusColor[s.status] || 'gray'} size="xs">{s.status}</Badge>
                    {s.status === 'completed' && (
                      <Link to={`/interview/${s.id}/results`} className="text-xs font-bold text-[#B625D6] hover:underline">
                        Results →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

    </motion.div>
  );
}
