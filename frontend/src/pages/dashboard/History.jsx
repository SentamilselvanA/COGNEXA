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
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-1">PRACTICE LOGS</span>
          <h1 className="text-2xl font-extrabold text-[#151522] tracking-tight">Interview History</h1>
          <p className="text-[#5F6070] text-xs mt-0.5">{total} total sessions recorded</p>
        </div>
        <Link to="/interview/setup">
          <Button size="sm" variant="primary"><Mic size={14} /> New Interview</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8B98]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by role or company..."
                className="w-full bg-[#FAFAFC] border border-[#E9E7EF] rounded-xl pl-9 pr-4 py-2.5 text-[#151522] placeholder-[#8A8B98] focus:outline-none focus:border-[#B625D6] text-sm"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary">Search</Button>
          </form>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-[#8A8B98]" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="bg-white border border-[#E9E7EF] rounded-xl px-3 py-2.5 text-[#151522] text-sm focus:outline-none focus:border-[#B625D6]"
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
          <Mic size={36} className="text-[#8A8B98] mx-auto mb-3" />
          <p className="text-[#151522] font-bold text-sm">No sessions found</p>
          <Link to="/interview/setup" className="text-[#B625D6] text-xs hover:underline mt-2 inline-block font-semibold">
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
              className="bg-white rounded-2xl p-4 border border-[#E9E7EF] shadow-xs flex items-center justify-between flex-wrap gap-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F4E8FF] flex items-center justify-center flex-shrink-0">
                  <Mic size={18} className="text-[#B625D6]" />
                </div>
                <div>
                  <p className="font-bold text-[#151522] text-sm">{s.role}</p>
                  <p className="text-xs text-[#5F6070]">
                    {s.company || 'General'} · {s.interview_type} · {new Date(s.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {s.total_score && (
                  <span className="text-sm font-bold text-[#B625D6]">{parseFloat(s.total_score).toFixed(1)}/10</span>
                )}
                <Badge color={statusColor[s.status] || 'gray'}>{s.status}</Badge>
                {s.difficulty && <Badge color={difficultyColor[s.difficulty] || 'gray'}>{s.difficulty}</Badge>}

                <div className="flex items-center gap-1">
                  {s.status === 'completed' && (
                    <Link to={`/interview/${s.id}/results`}>
                      <Button variant="outline" size="sm"><Eye size={14} /> Results</Button>
                    </Link>
                  )}
                  {(s.status === 'active' || s.status === 'pending') && (
                    <Link to={`/interview/${s.id}`}>
                      <Button variant="secondary" size="sm"><RotateCcw size={14} /> Continue</Button>
                    </Link>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}>
                    <Trash2 size={14} className="text-red-500" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            Previous
          </Button>
          <span className="text-sm text-[#5F6070] font-semibold">Page {page} of {Math.ceil(total / limit)}</span>
          <Button variant="secondary" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / limit)}>
            Next
          </Button>
        </div>
      )}
    </motion.div>
  );
}
