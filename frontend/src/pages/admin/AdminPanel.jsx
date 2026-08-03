import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BarChart2, MessageSquare, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function AdminPanel() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [tab, setTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [newQ, setNewQ] = useState({ company: '', role: '', category: '', question_text: '', expected_answer: '', difficulty: 'Medium' });

  useEffect(() => {
    Promise.all([
      api.get('/admin/analytics'),
      api.get('/admin/users'),
      api.get('/admin/questions'),
    ]).then(([a, u, q]) => {
      setAnalytics(a.data);
      setUsers(u.data.users);
      setQuestions(q.data);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = async (id) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle`);
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, is_active: res.data.is_active } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed'); }
  };

  const addQuestion = async () => {
    if (!newQ.question_text || !newQ.role) return toast.error('Role and question are required');
    try {
      const res = await api.post('/admin/questions', newQ);
      setQuestions((prev) => [res.data, ...prev]);
      setNewQ({ company: '', role: '', category: '', question_text: '', expected_answer: '', difficulty: 'Medium' });
      toast.success('Question added');
    } catch { toast.error('Failed to add question'); }
  };

  const deleteQuestion = async (id) => {
    if (!confirm('Delete this question?')) return;
    try {
      await api.delete(`/admin/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>;

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'questions', label: 'Questions', icon: MessageSquare },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
        <p className="text-gray-400 text-sm mt-1">Manage users, questions, and view analytics</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 glass rounded-xl p-1 w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-primary-500/20 text-primary-300' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Analytics Tab */}
      {tab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: analytics.totalUsers, color: 'text-blue-400' },
              { label: 'Total Sessions', value: analytics.totalSessions, color: 'text-green-400' },
              { label: 'Avg Score', value: `${analytics.avgScore}/10`, color: 'text-primary-400' },
              { label: 'Top Roles', value: analytics.topRoles?.length || 0, color: 'text-purple-400' },
            ].map(({ label, value, color }) => (
              <Card key={label}>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-gray-400 text-sm mt-1">{label}</p>
              </Card>
            ))}
          </div>

          {analytics.dailySignups?.length > 0 && (
            <Card>
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-primary-400" /> Daily Signups (30 days)
              </h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={analytics.dailySignups}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {analytics.topRoles?.length > 0 && (
            <Card>
              <h2 className="font-semibold text-white mb-4">Top Interview Roles</h2>
              <div className="space-y-2">
                {analytics.topRoles.map((r) => (
                  <div key={r.role} className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">{r.role}</span>
                    <Badge color="primary">{r.count} sessions</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <Card>
          <h2 className="font-semibold text-white mb-4">All Users ({users.length})</h2>
          <div className="space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-all flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-400 font-bold text-sm">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{u.name}</p>
                    <p className="text-xs text-gray-500">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color={u.role === 'admin' ? 'purple' : 'gray'}>{u.role}</Badge>
                  <Badge color={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Inactive'}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => toggleUser(u.id)}>
                    {u.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Questions Tab */}
      {tab === 'questions' && (
        <div className="space-y-4">
          <Card>
            <h2 className="font-semibold text-white mb-4">Add Predefined Question</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'company', placeholder: 'Company (optional)' },
                { key: 'role', placeholder: 'Role *' },
                { key: 'category', placeholder: 'Category' },
                { key: 'difficulty', placeholder: 'Difficulty', type: 'select', options: ['Easy', 'Medium', 'Hard'] },
              ].map(({ key, placeholder, type, options }) =>
                type === 'select' ? (
                  <select
                    key={key}
                    value={newQ[key]}
                    onChange={(e) => setNewQ((p) => ({ ...p, [key]: e.target.value }))}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
                  >
                    {options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    key={key}
                    value={newQ[key]}
                    onChange={(e) => setNewQ((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary-500"
                  />
                )
              )}
            </div>
            <textarea
              value={newQ.question_text}
              onChange={(e) => setNewQ((p) => ({ ...p, question_text: e.target.value }))}
              placeholder="Question text *"
              rows={2}
              className="w-full mt-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary-500 resize-none"
            />
            <textarea
              value={newQ.expected_answer}
              onChange={(e) => setNewQ((p) => ({ ...p, expected_answer: e.target.value }))}
              placeholder="Expected answer (optional)"
              rows={2}
              className="w-full mt-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary-500 resize-none"
            />
            <Button className="mt-3" onClick={addQuestion}>Add Question</Button>
          </Card>

          <Card>
            <h2 className="font-semibold text-white mb-4">Predefined Questions ({questions.length})</h2>
            {questions.length === 0 ? (
              <p className="text-gray-500 text-sm">No predefined questions yet</p>
            ) : (
              <div className="space-y-2">
                {questions.map((q) => (
                  <div key={q.id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white/3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">{q.question_text}</p>
                      <div className="flex gap-2 mt-1">
                        {q.role && <Badge color="primary">{q.role}</Badge>}
                        {q.category && <Badge color="blue">{q.category}</Badge>}
                        {q.difficulty && <Badge color={q.difficulty === 'Easy' ? 'green' : q.difficulty === 'Hard' ? 'red' : 'yellow'}>{q.difficulty}</Badge>}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => deleteQuestion(q.id)}>
                      <span className="text-red-400 text-xs">Delete</span>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </motion.div>
  );
}
