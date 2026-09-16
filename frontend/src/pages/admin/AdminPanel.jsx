import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BarChart2, MessageSquare, TrendingUp, Trash2, Shield } from 'lucide-react';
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

  const inputCls = "w-full bg-[#FAFAFC] border border-[#E9E7EF] rounded-xl px-4 py-2.5 text-[#151522] placeholder-[#8A8B98] text-sm focus:outline-none focus:border-[#B625D6] transition-all";

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#F4E8FF] flex items-center justify-center">
          <Shield size={20} className="text-[#B625D6]" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#151522] tracking-tight">Admin Panel</h1>
          <p className="text-[#5F6070] text-xs">Manage users, questions, and view platform analytics</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-2xl p-1.5 border border-[#E9E7EF] w-fit shadow-xs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === id ? 'bg-[#F4E8FF] text-[#B625D6]' : 'text-[#5F6070] hover:text-[#151522]'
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
              { label: 'Total Users', value: analytics.totalUsers, color: 'text-blue-600', bg: 'bg-[#EFF6FF]' },
              { label: 'Total Sessions', value: analytics.totalSessions, color: 'text-emerald-600', bg: 'bg-[#ECFDF5]' },
              { label: 'Avg Score', value: `${analytics.avgScore}/10`, color: 'text-[#B625D6]', bg: 'bg-[#F4E8FF]' },
              { label: 'Top Roles', value: analytics.topRoles?.length || 0, color: 'text-[#D946EF]', bg: 'bg-[#FCE7F8]' },
            ].map(({ label, value, color, bg }) => (
              <Card key={label}>
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <BarChart2 size={18} className={color} />
                </div>
                <p className={`text-2xl font-black ${color}`}>{value}</p>
                <p className="text-[#5F6070] text-xs font-medium mt-0.5">{label}</p>
              </Card>
            ))}
          </div>

          {analytics.dailySignups?.length > 0 && (
            <Card>
              <h2 className="font-bold text-[#151522] mb-4 flex items-center gap-2 text-base">
                <TrendingUp size={16} className="text-[#B625D6]" /> Daily Signups (30 days)
              </h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={analytics.dailySignups}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E7EF" />
                  <XAxis dataKey="date" tick={{ fill: '#8A8B98', fontSize: 10 }} tickFormatter={(v) => v.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8A8B98', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#FFFFFF', border: '1px solid #E9E7EF', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }} />
                  <Bar dataKey="count" fill="#B625D6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {analytics.topRoles?.length > 0 && (
            <Card>
              <h2 className="font-bold text-[#151522] mb-4 text-base">Top Interview Roles</h2>
              <div className="space-y-2">
                {analytics.topRoles.map((r) => (
                  <div key={r.role} className="flex items-center justify-between p-3 rounded-xl bg-[#FAFAFC] border border-[#E9E7EF] text-sm">
                    <span className="font-semibold text-[#151522]">{r.role}</span>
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
          <h2 className="font-bold text-[#151522] mb-4 text-base">All Users ({users.length})</h2>
          <div className="space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAFAFC] border border-[#E9E7EF] hover:shadow-xs transition-all flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F4E8FF] flex items-center justify-center text-[#B625D6] font-bold text-sm">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#151522]">{u.name}</p>
                    <p className="text-xs text-[#5F6070]">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color={u.role === 'admin' ? 'purple' : 'gray'}>{u.role}</Badge>
                  <Badge color={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Inactive'}</Badge>
                  <Button variant="outline" size="sm" onClick={() => toggleUser(u.id)}>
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
            <h2 className="font-bold text-[#151522] mb-4 text-base">Add Predefined Question</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'company', placeholder: 'Company (optional)' },
                { key: 'role', placeholder: 'Role *' },
                { key: 'category', placeholder: 'Category' },
              ].map(({ key, placeholder }) => (
                <input
                  key={key}
                  value={newQ[key]}
                  onChange={(e) => setNewQ((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className={inputCls}
                />
              ))}
              <select
                value={newQ.difficulty}
                onChange={(e) => setNewQ((p) => ({ ...p, difficulty: e.target.value }))}
                className={inputCls}
              >
                {['Easy', 'Medium', 'Hard'].map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <textarea
              value={newQ.question_text}
              onChange={(e) => setNewQ((p) => ({ ...p, question_text: e.target.value }))}
              placeholder="Question text *"
              rows={2}
              className={`${inputCls} mt-3 resize-none`}
            />
            <textarea
              value={newQ.expected_answer}
              onChange={(e) => setNewQ((p) => ({ ...p, expected_answer: e.target.value }))}
              placeholder="Expected answer (optional)"
              rows={2}
              className={`${inputCls} mt-3 resize-none`}
            />
            <Button className="mt-3" variant="primary" onClick={addQuestion}>Add Question</Button>
          </Card>

          <Card>
            <h2 className="font-bold text-[#151522] mb-4 text-base">Predefined Questions ({questions.length})</h2>
            {questions.length === 0 ? (
              <p className="text-[#8A8B98] text-sm">No predefined questions yet</p>
            ) : (
              <div className="space-y-2">
                {questions.map((q) => (
                  <div key={q.id} className="flex items-start justify-between gap-3 p-4 rounded-xl bg-[#FAFAFC] border border-[#E9E7EF]">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#151522] font-medium">{q.question_text}</p>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {q.role && <Badge color="primary">{q.role}</Badge>}
                        {q.category && <Badge color="blue">{q.category}</Badge>}
                        {q.difficulty && <Badge color={q.difficulty === 'Easy' ? 'green' : q.difficulty === 'Hard' ? 'red' : 'yellow'}>{q.difficulty}</Badge>}
                      </div>
                    </div>
                    <Button variant="danger" size="sm" onClick={() => deleteQuestion(q.id)}>
                      <Trash2 size={13} />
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
