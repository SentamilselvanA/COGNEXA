import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Code2, ExternalLink, CheckCircle, Zap, Filter, BarChart2, Star } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { SkeletonCard } from '../../../components/ui/Skeleton';

const TOPICS = [
  'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue',
  'Trees', 'Graphs', 'Dynamic Programming', 'Greedy',
  'Binary Search', 'Recursion', 'Bit Manipulation',
];

const PLATFORMS = { LeetCode: 'text-yellow-400', Codeforces: 'text-blue-400', HackerRank: 'text-green-400', CodeChef: 'text-orange-400' };
const DIFF_COLOR = { Easy: 'green', Medium: 'yellow', Hard: 'red' };

export default function CodingPractice() {
  const [tab, setTab] = useState('problems');
  const [problems, setProblems] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);
  const [filters, setFilters] = useState({ topic: '', difficulty: '' });
  const [markingId, setMarkingId] = useState(null);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.topic) params.append('topic', filters.topic);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      const [probRes, statsRes] = await Promise.all([
        api.get(`/coding/problems?${params}`),
        api.get('/coding/stats'),
      ]);
      setProblems(probRes.data.problems);
      setStats(statsRes.data);
    } catch {
      toast.error('Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await api.get('/coding/recommendations');
      setRecommendations(res.data);
    } catch {
      toast.error('Failed to load recommendations');
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => { fetchProblems(); }, [filters]);
  useEffect(() => { if (tab === 'recommendations') fetchRecommendations(); }, [tab]);

  const markSolved = async (problemId) => {
    setMarkingId(problemId);
    try {
      const res = await api.post('/coding/solved', { problemId });
      setProblems((prev) => prev.map((p) => p.id === problemId ? { ...p, is_solved: true } : p));
      toast.success(`+${res.data.xp} XP earned!`);
    } catch {
      toast.error('Failed to mark as solved');
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Code2 size={24} className="text-primary-400" /> Coding Practice
          </h1>
          <p className="text-gray-400 text-sm mt-1">Practice DSA problems and get AI-powered recommendations</p>
        </div>
        {stats && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-400 font-semibold">{stats.stats?.easy || 0} Easy</span>
            <span className="text-yellow-400 font-semibold">{stats.stats?.medium || 0} Medium</span>
            <span className="text-red-400 font-semibold">{stats.stats?.hard || 0} Hard</span>
            <span className="text-gray-400">{stats.stats?.total_solved || 0} Solved</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 glass rounded-xl p-1 w-fit">
        {[
          { id: 'problems', label: 'Problem Bank' },
          { id: 'recommendations', label: 'AI Recommendations' },
          { id: 'stats', label: 'My Progress' },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-primary-500/20 text-primary-300' : 'text-gray-400 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Problems Tab */}
      {tab === 'problems' && (
        <div className="space-y-4">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-wrap gap-3 items-center">
              <Filter size={14} className="text-gray-400" />
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilters((f) => ({ ...f, topic: '' }))}
                  className={`px-3 py-1 rounded-lg text-xs border transition-all ${!filters.topic ? 'bg-primary-500/20 border-primary-500/40 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400'}`}
                >
                  All Topics
                </button>
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilters((f) => ({ ...f, topic: f.topic === t ? '' : t }))}
                    className={`px-3 py-1 rounded-lg text-xs border transition-all ${filters.topic === t ? 'bg-primary-500/20 border-primary-500/40 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 ml-auto">
                {['Easy', 'Medium', 'Hard'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setFilters((f) => ({ ...f, difficulty: f.difficulty === d ? '' : d }))}
                    className={`px-3 py-1 rounded-lg text-xs border transition-all ${filters.difficulty === d ? 'bg-primary-500/20 border-primary-500/40 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : problems.length === 0 ? (
            <Card className="text-center py-12">
              <Code2 size={40} className="text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No problems found. Try adjusting filters.</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {problems.map((p) => (
                <div key={p.id} className={`glass rounded-xl p-4 flex items-center justify-between flex-wrap gap-3 ${p.is_solved ? 'border border-green-500/20' : ''}`}>
                  <div className="flex items-center gap-3">
                    {p.is_solved
                      ? <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                      : <div className="w-4.5 h-4.5 rounded-full border-2 border-gray-600 flex-shrink-0" />}
                    <div>
                      <p className="text-sm font-medium text-white">{p.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-xs ${PLATFORMS[p.platform] || 'text-gray-400'}`}>{p.platform}</span>
                        {p.estimated_time && <span className="text-xs text-gray-500">~{p.estimated_time}min</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge color="primary">{p.topic}</Badge>
                    <Badge color={DIFF_COLOR[p.difficulty] || 'gray'}>{p.difficulty}</Badge>
                    {p.problem_link && (
                      <a href={p.problem_link} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm"><ExternalLink size={14} /></Button>
                      </a>
                    )}
                    {!p.is_solved && (
                      <Button
                        size="sm"
                        variant="outline"
                        loading={markingId === p.id}
                        onClick={() => markSolved(p.id)}
                      >
                        Mark Solved
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recommendations Tab */}
      {tab === 'recommendations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm">AI-curated problems based on your level and weak topics</p>
            <Button variant="secondary" size="sm" onClick={fetchRecommendations} loading={recLoading}>
              <Zap size={14} /> Refresh
            </Button>
          </div>
          {recLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : recommendations.length === 0 ? (
            <Card className="text-center py-12">
              <Zap size={40} className="text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Click Refresh to get AI recommendations</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((r, i) => (
                <Card key={i} hover>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="font-medium text-white">{r.title}</p>
                      <span className={`text-xs ${PLATFORMS[r.platform] || 'text-gray-400'}`}>{r.platform}</span>
                    </div>
                    <Badge color={DIFF_COLOR[r.difficulty] || 'gray'}>{r.difficulty}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge color="primary">{r.topic}</Badge>
                    {r.estimated_time && <span className="text-xs text-gray-500">~{r.estimated_time}min</span>}
                  </div>
                  {r.reason && <p className="text-xs text-gray-400 mb-3 leading-relaxed">{r.reason}</p>}
                  {r.problem_link && (
                    <a href={r.problem_link} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="w-full">
                        <ExternalLink size={14} /> Solve on {r.platform}
                      </Button>
                    </a>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stats Tab */}
      {tab === 'stats' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Solved', value: stats.stats?.total_solved || 0, color: 'text-primary-400' },
              { label: 'Easy', value: stats.stats?.easy || 0, color: 'text-green-400' },
              { label: 'Medium', value: stats.stats?.medium || 0, color: 'text-yellow-400' },
              { label: 'Hard', value: stats.stats?.hard || 0, color: 'text-red-400' },
            ].map(({ label, value, color }) => (
              <Card key={label}>
                <p className={`text-3xl font-bold ${color}`}>{value}</p>
                <p className="text-gray-400 text-sm mt-1">{label}</p>
              </Card>
            ))}
          </div>

          {stats.topicBreakdown?.length > 0 && (
            <Card>
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart2 size={16} className="text-primary-400" /> Problems Solved by Topic
              </h2>
              <div className="space-y-2">
                {stats.topicBreakdown.map((t) => (
                  <div key={t.topic} className="flex items-center gap-3">
                    <span className="text-sm text-gray-400 w-36 flex-shrink-0">{t.topic}</span>
                    <div className="flex-1">
                      <ProgressBar value={t.solved} max={Math.max(...stats.topicBreakdown.map((x) => x.solved), 1)} size="sm" />
                    </div>
                    <span className="text-sm text-white font-medium w-8 text-right">{t.solved}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </motion.div>
  );
}
