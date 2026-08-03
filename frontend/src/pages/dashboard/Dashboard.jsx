import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mic, TrendingUp, Target, Flame, Clock, CheckCircle,
  ArrowRight, Plus, BarChart2
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import { SkeletonCard } from '../../components/ui/Skeleton';

const stagger = { visible: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

const difficultyColor = { Easy: 'green', Medium: 'yellow', Hard: 'red' };
const statusColor = { completed: 'green', active: 'blue', pending: 'gray' };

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
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentSessions = data?.recentSessions || [];
  const weeklyPerformance = data?.weeklyPerformance || [];

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      {/* Welcome Banner */}
      <motion.div variants={fadeUp} className="glass rounded-2xl p-6 bg-gradient-to-r from-primary-600/20 to-accent-600/20 border border-primary-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-400 mt-1">Ready to ace your next interview?</p>
          </div>
          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-accent-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:from-primary-700 hover:to-accent-700 transition-all"
          >
            <Plus size={16} /> New Interview
          </Link>
        </div>

        {/* Profile Completion */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-400">Profile Completion</span>
            <span className="text-primary-300 font-medium">{data?.user?.profileCompletion || 0}%</span>
          </div>
          <ProgressBar value={data?.user?.profileCompletion || 0} />
          {(data?.user?.profileCompletion || 0) < 100 && (
            <Link to="/profile" className="text-xs text-primary-400 hover:text-primary-300 mt-1 inline-block">
              Complete your profile →
            </Link>
          )}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Mic, label: 'Total Sessions', value: stats.totalSessions || 0, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { icon: CheckCircle, label: 'Completed', value: stats.completedSessions || 0, color: 'text-green-400', bg: 'bg-green-500/10' },
          { icon: TrendingUp, label: 'Avg Score', value: `${stats.avgScore || 0}/10`, color: 'text-primary-400', bg: 'bg-primary-500/10' },
          { icon: Flame, label: 'Practice Streak', value: `${stats.practiceStreak || 0} days`, color: 'text-orange-400', bg: 'bg-orange-500/10' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <motion.div key={label} variants={fadeUp}>
            <Card>
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                <Icon size={20} className={color} />
              </div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-gray-400 text-sm mt-1">{label}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Performance Chart */}
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <BarChart2 size={18} className="text-primary-400" /> Weekly Performance
              </h2>
            </div>
            {weeklyPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weeklyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                    labelStyle={{ color: '#fff' }}
                    itemStyle={{ color: '#818cf8' }}
                  />
                  <Line type="monotone" dataKey="avg_score" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
                Complete interviews to see your performance trend
              </div>
            )}
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeUp}>
          <Card>
            <h2 className="font-semibold text-white mb-4">Quick Actions</h2>
            <div className="space-y-3">
              {[
                { to: '/interview/setup', icon: Mic, label: 'Start Interview', desc: 'Practice with AI' },
                { to: '/resume', icon: Target, label: 'Upload Resume', desc: 'AI-powered parsing' },
                { to: '/history', icon: Clock, label: 'View History', desc: 'Past sessions' },
              ].map(({ to, icon: Icon, label, desc }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all group"
                >
                  <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{label}</p>
                    <p className="text-xs text-gray-500">{desc}</p>
                  </div>
                  <ArrowRight size={14} className="text-gray-600 group-hover:text-primary-400 transition-colors" />
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Sessions */}
      <motion.div variants={fadeUp}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Recent Sessions</h2>
            <Link to="/history" className="text-sm text-primary-400 hover:text-primary-300">View all →</Link>
          </div>
          {recentSessions.length === 0 ? (
            <div className="text-center py-10">
              <Mic size={40} className="text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No interviews yet</p>
              <Link to="/interview/setup" className="text-primary-400 text-sm hover:text-primary-300 mt-1 inline-block">
                Start your first interview →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center">
                      <Mic size={16} className="text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{s.role}</p>
                      <p className="text-xs text-gray-500">{s.company || 'General'} · {new Date(s.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.total_score && (
                      <span className="text-sm font-semibold text-primary-300">{parseFloat(s.total_score).toFixed(1)}/10</span>
                    )}
                    <Badge color={statusColor[s.status] || 'gray'}>{s.status}</Badge>
                    {s.difficulty && <Badge color={difficultyColor[s.difficulty] || 'gray'}>{s.difficulty}</Badge>}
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
