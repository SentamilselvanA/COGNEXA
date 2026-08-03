import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain, Flame, Trophy, Target, Zap, BookOpen, Code2, Cpu,
  Bot, TrendingUp, Star, ChevronRight, CheckCircle, Building2,
  BarChart2, Award
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

const stagger = { visible: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

const LEVEL_COLORS = {
  Beginner: { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30' },
  Intermediate: { text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
  Advanced: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  Expert: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
};

const BADGE_ICONS = {
  assessment_complete: '🎯',
  first_interview: '🎤',
  streak_7: '🔥',
  streak_30: '⚡',
  problems_10: '💻',
  problems_50: '🏆',
  mcq_master: '🧠',
};

const readinessColor = (score) => {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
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

  const { user: userData, progress, achievements, dailyTasks, weeklyPerformance, recentActivity } = data;
  const level = userData?.user_level || 'Beginner';
  const levelStyle = LEVEL_COLORS[level] || LEVEL_COLORS.Beginner;
  const xp = userData?.xp_points || 0;
  const readiness = userData?.readiness || userData?.interview_readiness || 0;

  // Radar data for skills
  const radarData = [
    { subject: 'Aptitude', score: parseFloat(progress?.aptitudeScore || 0) },
    { subject: 'Coding', score: parseFloat(progress?.codingScore || 0) },
    { subject: 'MCQ', score: parseFloat(progress?.mcqScore || 0) },
    { subject: 'Interview', score: parseFloat(progress?.interviewScore || 0) },
  ];

  const tasks = dailyTasks?.tasks || {};
  const completedTasks = dailyTasks?.completed_tasks || [];

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      {/* Hero Banner */}
      <motion.div variants={fadeUp} className="glass rounded-2xl p-6 bg-gradient-to-r from-primary-600/20 to-accent-600/20 border border-primary-500/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {userData?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Welcome back, {userData?.name?.split(' ')[0]}!</h1>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className={`text-sm font-semibold px-2.5 py-0.5 rounded-full border ${levelStyle.bg} ${levelStyle.text} ${levelStyle.border}`}>
                  {level}
                </span>
                <span className="text-sm text-yellow-400 flex items-center gap-1">
                  <Zap size={14} /> {xp.toLocaleString()} XP
                </span>
                <span className="text-sm text-orange-400 flex items-center gap-1">
                  <Flame size={14} /> {progress?.current_streak || 0} day streak
                </span>
              </div>
            </div>
          </div>

          {/* Readiness Score */}
          <div className="text-center lg:text-right">
            <p className="text-xs text-gray-400 mb-1">Interview Readiness</p>
            <p className={`text-4xl font-bold ${readinessColor(readiness)}`}>{readiness}<span className="text-lg text-gray-400">/100</span></p>
            <div className="w-32 mx-auto lg:ml-auto mt-1">
              <ProgressBar value={readiness} color={readiness >= 70 ? 'green' : readiness >= 40 ? 'yellow' : 'red'} size="sm" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Aptitude Score', value: `${progress?.aptitudeScore || 0}%`, color: 'text-blue-400', bg: 'bg-blue-500/10', to: '/learn/aptitude' },
          { icon: Code2, label: 'Problems Solved', value: progress?.problems_solved || 0, color: 'text-green-400', bg: 'bg-green-500/10', to: '/learn/coding' },
          { icon: Cpu, label: 'MCQ Score', value: `${progress?.mcqScore || 0}%`, color: 'text-purple-400', bg: 'bg-purple-500/10', to: '/learn/mcq' },
          { icon: Trophy, label: 'Total Sessions', value: progress?.total_sessions || 0, color: 'text-yellow-400', bg: 'bg-yellow-500/10', to: '/history' },
        ].map(({ icon: Icon, label, value, color, bg, to }) => (
          <motion.div key={label} variants={fadeUp}>
            <Link to={to}>
              <Card hover>
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon size={20} className={color} />
                </div>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-gray-400 text-sm mt-1">{label}</p>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <Card>
            <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
              <Target size={16} className="text-primary-400" /> Today's Practice Plan
              <Badge color="primary" className="ml-auto">{level}</Badge>
            </h2>
            <div className="space-y-3">
              {tasks.aptitude && (
                <Link to="/learn/aptitude" className="flex items-center justify-between p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 hover:bg-blue-500/10 transition-all group">
                  <div className="flex items-center gap-3">
                    <BookOpen size={18} className="text-blue-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Aptitude Practice</p>
                      <p className="text-xs text-gray-500">{tasks.aptitude.count} questions · {tasks.aptitude.sections?.join(', ')}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-500 group-hover:text-blue-400 transition-colors" />
                </Link>
              )}
              {tasks.coding && (
                <Link to="/learn/coding" className="flex items-center justify-between p-3 rounded-xl bg-green-500/5 border border-green-500/20 hover:bg-green-500/10 transition-all group">
                  <div className="flex items-center gap-3">
                    <Code2 size={18} className="text-green-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Coding Problems</p>
                      <p className="text-xs text-gray-500">{tasks.coding.count} {tasks.coding.difficulty} problems · {tasks.coding.topics?.join(', ')}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-500 group-hover:text-green-400 transition-colors" />
                </Link>
              )}
              {tasks.mcq && (
                <Link to="/learn/mcq" className="flex items-center justify-between p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 hover:bg-purple-500/10 transition-all group">
                  <div className="flex items-center gap-3">
                    <Cpu size={18} className="text-purple-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Technical MCQs</p>
                      <p className="text-xs text-gray-500">{tasks.mcq.count} questions · {tasks.mcq.type}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-500 group-hover:text-purple-400 transition-colors" />
                </Link>
              )}
              {tasks.mockInterview && (
                <Link to="/interview/setup" className="flex items-center justify-between p-3 rounded-xl bg-primary-500/5 border border-primary-500/20 hover:bg-primary-500/10 transition-all group">
                  <div className="flex items-center gap-3">
                    <Brain size={18} className="text-primary-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Full Mock Interview</p>
                      <p className="text-xs text-gray-500">AI-powered · Company-specific</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-500 group-hover:text-primary-400 transition-colors" />
                </Link>
              )}
              <Link to="/learn/assistant" className="flex items-center justify-between p-3 rounded-xl bg-accent-600/5 border border-accent-600/20 hover:bg-accent-600/10 transition-all group">
                <div className="flex items-center gap-3">
                  <Bot size={18} className="text-accent-400" />
                  <div>
                    <p className="text-sm font-medium text-white">AI Learning Assistant</p>
                    <p className="text-xs text-gray-500">Ask doubts, get explanations</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-500 group-hover:text-accent-400 transition-colors" />
              </Link>
            </div>
          </Card>
        </motion.div>

        {/* Skills Radar */}
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart2 size={16} className="text-primary-400" /> Skill Overview
            </h2>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {radarData.map((d) => (
                <div key={d.subject}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-gray-400">{d.subject}</span>
                    <span className="text-white">{d.score}%</span>
                  </div>
                  <ProgressBar value={d.score} size="sm" />
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Performance */}
        {weeklyPerformance?.length > 0 && (
          <motion.div variants={fadeUp}>
            <Card>
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-primary-400" /> Weekly Performance
              </h2>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={weeklyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 10 }} tickFormatter={(v) => v?.slice(5)} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  <Line type="monotone" dataKey="avg_score" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} name="Score" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        )}

        {/* Target Company */}
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Building2 size={16} className="text-primary-400" /> Target Company
            </h2>
            {userData?.target_company && (
              <div className="flex items-center gap-2 mb-3 p-2 glass rounded-xl border border-primary-500/20">
                <Star size={14} className="text-yellow-400" />
                <span className="text-primary-300 font-medium text-sm">{userData.target_company}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {companies.map((c) => (
                <button
                  key={c}
                  onClick={() => setTargetCompany(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs border transition-all ${
                    userData?.target_company === c
                      ? 'bg-primary-500/20 border-primary-500/50 text-primary-300'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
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
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Award size={16} className="text-yellow-400" /> Achievements
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {achievements.map((a) => (
                <div key={a.badge_key} className="text-center p-3 glass rounded-xl border border-yellow-500/20">
                  <div className="text-3xl mb-1">{BADGE_ICONS[a.badge_key] || '🏅'}</div>
                  <p className="text-xs font-medium text-white">{a.badge_name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{new Date(a.earned_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Leaderboard */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Trophy size={16} className="text-yellow-400" /> Leaderboard
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setShowLeaderboard(!showLeaderboard)}>
              {showLeaderboard ? 'Hide' : 'Show'}
            </Button>
          </div>
          {showLeaderboard && (
            <div className="space-y-2">
              {leaderboard.slice(0, 10).map((u, i) => (
                <div key={u.id} className={`flex items-center gap-3 p-3 rounded-xl ${u.id === user?.id ? 'bg-primary-500/10 border border-primary-500/20' : 'bg-white/3'}`}>
                  <span className={`text-sm font-bold w-6 text-center ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500'}`}>
                    {i + 1}
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-400 font-bold text-sm">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{u.name} {u.id === user?.id && '(You)'}</p>
                    <p className="text-xs text-gray-500">{u.user_level} · {u.current_streak || 0} day streak</p>
                  </div>
                  <span className="text-sm font-semibold text-yellow-400">{(u.xp_points || 0).toLocaleString()} XP</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
