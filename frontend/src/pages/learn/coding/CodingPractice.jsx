import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Code2, ExternalLink, CheckCircle, Zap, Filter, BarChart2, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import ProgressBar from '../../../components/ui/ProgressBar';
import { SkeletonCard } from '../../../components/ui/Skeleton';

const TOPICS = [
  'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue',
  'Trees', 'Graphs', 'Dynamic Programming', 'Greedy',
  'Binary Search', 'Recursion', 'Bit Manipulation',
];

const PLATFORMS = { LeetCode: 'text-amber-600', Codeforces: 'text-blue-600', HackerRank: 'text-emerald-600', CodeChef: 'text-orange-600' };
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
      toast.error('Failed to load coding problems');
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
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-5xl mx-auto">
      
      {/* Spec #11 Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6]">DSA PRACTICE TRACK</span>
          <h1 className="text-3xl font-extrabold text-[#151522] tracking-tight">Coding Practice</h1>
          <p className="text-sm text-[#5F6070] mt-0.5">Sharpen your problem-solving skills with curated algorithm challenges.</p>
        </div>

        {/* Spec #11 Metrics (Solved, Easy, Medium, Hard) */}
        {stats && (
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-[#E9E7EF] shadow-xs text-xs font-bold">
            <span className="text-emerald-700">{stats.stats?.easy || 0} Easy</span>
            <span className="text-amber-700">{stats.stats?.medium || 0} Medium</span>
            <span className="text-red-700">{stats.stats?.hard || 0} Hard</span>
            <span className="text-[#B625D6] font-extrabold border-l pl-3 border-[#E9E7EF]">{stats.stats?.total_solved || 0} Solved</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-2xl p-1.5 border border-[#E9E7EF] w-fit shadow-xs">
        {[
          { id: 'problems', label: 'Recommended Problems' },
          { id: 'recommendations', label: 'AI Curated Track' },
          { id: 'stats', label: 'My Progress' },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === id ? 'bg-[#F4E8FF] text-[#B625D6]' : 'text-[#5F6070] hover:text-[#151522]'
            }`}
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
              <Filter size={14} className="text-[#8A8B98]" />
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilters((f) => ({ ...f, topic: '' }))}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    !filters.topic ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6]' : 'bg-white border-[#E9E7EF] text-[#5F6070]'
                  }`}
                >
                  All Topics
                </button>
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilters((f) => ({ ...f, topic: f.topic === t ? '' : t }))}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      filters.topic === t ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6]' : 'bg-white border-[#E9E7EF] text-[#5F6070]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : problems.length === 0 ? (
            <Card className="text-center py-12">
              <Code2 size={36} className="text-[#8A8B98] mx-auto mb-2" />
              <p className="text-xs font-bold text-[#151522]">No problems matching filters</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {/* Spec #11 Card: Problem title, Difficulty, Topic, Platform, Estimated time, [Solve ->] */}
              {problems.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl p-5 border border-[#E9E7EF] shadow-xs flex items-center justify-between flex-wrap gap-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3.5">
                    {p.is_solved ? (
                      <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex-shrink-0" />
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-[#151522]">{p.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[#5F6070]">
                        <span className={`font-bold ${PLATFORMS[p.platform] || 'text-[#5F6070]'}`}>{p.platform}</span>
                        <span>·</span>
                        <span>~{p.estimated_time || 25} mins</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge color="primary">{p.topic}</Badge>
                    <Badge color={DIFF_COLOR[p.difficulty] || 'gray'}>{p.difficulty}</Badge>
                    
                    {p.problem_link && (
                      <a href={p.problem_link} target="_blank" rel="noopener noreferrer">
                        <Button variant="primary" size="sm">
                          Solve <ArrowRight size={14} />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recommendations */}
      {tab === 'recommendations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5F6070] font-medium">Curated practice queue based on weak topics</p>
            <Button variant="secondary" size="sm" onClick={fetchRecommendations} loading={recLoading}>
              <Zap size={14} /> Refresh AI Queue
            </Button>
          </div>
          {recLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((r, i) => (
                <Card key={i} hover>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="font-bold text-[#151522] text-sm">{r.title}</p>
                      <span className="text-xs font-semibold text-[#5F6070]">{r.platform}</span>
                    </div>
                    <Badge color={DIFF_COLOR[r.difficulty] || 'gray'}>{r.difficulty}</Badge>
                  </div>
                  <p className="text-xs text-[#5F6070] mb-4 leading-relaxed">{r.reason}</p>
                  {r.problem_link && (
                    <a href={r.problem_link} target="_blank" rel="noopener noreferrer">
                      <Button variant="primary" size="sm" className="w-full">
                        Solve on {r.platform} →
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
              { label: 'Total Solved', value: stats.stats?.total_solved || 0, color: 'text-[#B625D6]' },
              { label: 'Easy', value: stats.stats?.easy || 0, color: 'text-emerald-600' },
              { label: 'Medium', value: stats.stats?.medium || 0, color: 'text-amber-600' },
              { label: 'Hard', value: stats.stats?.hard || 0, color: 'text-red-600' },
            ].map(({ label, value, color }) => (
              <Card key={label}>
                <p className={`text-3xl font-black ${color}`}>{value}</p>
                <p className="text-xs font-bold text-[#5F6070] mt-1">{label}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

    </motion.div>
  );
}
