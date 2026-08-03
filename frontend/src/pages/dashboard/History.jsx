import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Trash2, Eye, RotateCcw, Filter, Mic } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

const difficultyColor = { Easy: 'green', Medium: 'yellow', Hard: 'red' };
const statusColor = { completed: 'green', active: 'blue', pending: 'gray', generating: 'purple' };

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      const res = await api.get(`/interview/sessions?${params}`);
      setSessions(res.data.sessions);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSessions(); }, [page, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchSessions();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this session?')) return;
    try {
      await api.delete(`/interview/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      toast.success('Session deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Interview History</h1>
          <p className="text-gray-400 text-sm mt-1">{total} total sessions</p>
        </div>
        <Link to="/interview/setup">
          <Button size="sm"><Mic size={14} /> New Interview</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by role or company..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 text-sm"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary">Search</Button>
          </form>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-primary-500"
            >
              <option value="">All Status</option>
              <option value="completed">Completed</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Sessions List */}
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : sessions.length === 0 ? (
        <Card className="text-center py-16">
          <Mic size={40} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No sessions found</p>
          <Link to="/interview/setup" className="text-primary-400 text-sm hover:text-primary-300 mt-2 inline-block">
            Start your first interview →
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-4 flex items-center justify-between flex-wrap gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                  <Mic size={18} className="text-primary-400" />
                </div>
                <div>
                  <p className="font-medium text-white">{s.role}</p>
                  <p className="text-xs text-gray-500">
                    {s.company || 'General'} · {s.interview_type} · {new Date(s.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {s.total_score && (
                  <span className="text-sm font-semibold text-primary-300">{parseFloat(s.total_score).toFixed(1)}/10</span>
                )}
                <Badge color={statusColor[s.status] || 'gray'}>{s.status}</Badge>
                {s.difficulty && <Badge color={difficultyColor[s.difficulty] || 'gray'}>{s.difficulty}</Badge>}

                <div className="flex items-center gap-1">
                  {s.status === 'completed' && (
                    <Link to={`/interview/${s.id}/results`}>
                      <Button variant="ghost" size="sm"><Eye size={14} /> Results</Button>
                    </Link>
                  )}
                  {(s.status === 'active' || s.status === 'pending') && (
                    <Link to={`/interview/${s.id}`}>
                      <Button variant="ghost" size="sm"><RotateCcw size={14} /> Continue</Button>
                    </Link>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}>
                    <Trash2 size={14} className="text-red-400" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            Previous
          </Button>
          <span className="text-sm text-gray-400">Page {page} of {Math.ceil(total / limit)}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / limit)}>
            Next
          </Button>
        </div>
      )}
    </motion.div>
  );
}
