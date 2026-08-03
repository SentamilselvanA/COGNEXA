import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, TrendingUp, TrendingDown, Clock, Target,
  ChevronDown, ChevronUp, Lightbulb, CheckCircle, XCircle, RotateCcw
} from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

const scoreColor = (s) => s >= 7 ? 'text-green-400' : s >= 5 ? 'text-yellow-400' : 'text-red-400';
const scoreBg = (s) => s >= 7 ? 'bg-green-500/10 border-green-500/20' : s >= 5 ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-red-500/10 border-red-500/20';

export default function InterviewResults() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    api.get(`/interview/sessions/${id}/results`)
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>;

  const { session, questions, analytics } = data;
  const score = parseFloat(session.total_score || 0);
  const timeTaken = session.time_taken ? `${Math.floor(session.time_taken / 60)}m ${session.time_taken % 60}s` : 'N/A';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Interview Results</h1>
          <p className="text-gray-400 text-sm">{session.role} · {session.company || 'General'}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/interview/setup">
            <Button variant="secondary" size="sm"><RotateCcw size={14} /> Retake</Button>
          </Link>
          <Link to="/history">
            <Button variant="ghost" size="sm">View History</Button>
          </Link>
        </div>
      </div>

      {/* Score Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Trophy, label: 'Overall Score', value: `${score.toFixed(1)}/10`, color: scoreColor(score) },
          { icon: Target, label: 'Questions', value: questions.length, color: 'text-blue-400' },
          { icon: CheckCircle, label: 'Answered', value: questions.filter((q) => q.user_answer?.trim()).length, color: 'text-green-400' },
          { icon: Clock, label: 'Time Taken', value: timeTaken, color: 'text-purple-400' },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <Icon size={20} className={`${color} mb-2`} />
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-gray-400 text-sm mt-1">{label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Topic Scores Chart */}
        {analytics?.topicScores?.length > 0 && (
          <Card>
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-primary-400" /> Topic-wise Scores
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.topicScores} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" domain={[0, 10]} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis type="category" dataKey="topic" tick={{ fill: '#9ca3af', fontSize: 11 }} width={80} />
                <Tooltip
                  contentStyle={{ background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                  itemStyle={{ color: '#818cf8' }}
                />
                <Bar dataKey="score" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Radar Chart */}
        {analytics?.topicScores?.length > 2 && (
          <Card>
            <h2 className="font-semibold text-white mb-4">Performance Radar</h2>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={analytics.topicScores}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="topic" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>

      {/* Weak / Strong Areas */}
      {(analytics?.weakAreas?.length > 0 || analytics?.strongAreas?.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {analytics.strongAreas?.length > 0 && (
            <Card>
              <h3 className="font-semibold text-green-400 flex items-center gap-2 mb-3">
                <TrendingUp size={16} /> Strong Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {analytics.strongAreas.map((a) => <Badge key={a} color="green">{a}</Badge>)}
              </div>
            </Card>
          )}
          {analytics.weakAreas?.length > 0 && (
            <Card>
              <h3 className="font-semibold text-red-400 flex items-center gap-2 mb-3">
                <TrendingDown size={16} /> Weak Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {analytics.weakAreas.map((a) => <Badge key={a} color="red">{a}</Badge>)}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* AI Recommendations */}
      {analytics?.recommendations?.recommendations?.length > 0 && (
        <Card>
          <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
            <Lightbulb size={16} className="text-yellow-400" /> AI Recommendations
          </h2>
          <div className="space-y-2">
            {analytics.recommendations.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <CheckCircle size={14} className="text-primary-400 mt-0.5 flex-shrink-0" />
                {r}
              </div>
            ))}
          </div>
          {analytics.recommendations.focus_areas?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-sm text-gray-400 mb-2">Focus Areas:</p>
              <div className="flex flex-wrap gap-2">
                {analytics.recommendations.focus_areas.map((f) => <Badge key={f} color="purple">{f}</Badge>)}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Per-Question Feedback */}
      <div>
        <h2 className="font-semibold text-white mb-4">Detailed Feedback</h2>
        <div className="space-y-3">
          {questions.map((q, i) => {
            const feedback = q.feedback || {};
            const isOpen = expanded[q.id];
            return (
              <div key={q.id} className={`glass rounded-2xl overflow-hidden border ${scoreBg(q.score || 0)}`}>
                <button
                  onClick={() => setExpanded((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-xs text-gray-500 font-mono flex-shrink-0">Q{i + 1}</span>
                    <p className="text-sm text-white truncate">{q.question_text}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                    {q.category && <Badge color="primary">{q.category}</Badge>}
                    <span className={`text-lg font-bold ${scoreColor(q.score || 0)}`}>
                      {q.score != null ? `${parseFloat(q.score).toFixed(1)}/10` : 'N/A'}
                    </span>
                    {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 space-y-4 border-t border-white/10 pt-4">
                    {q.user_answer && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Your Answer</p>
                        <p className="text-sm text-gray-300 bg-white/5 rounded-xl p-3 leading-relaxed">{q.user_answer}</p>
                      </div>
                    )}

                    {feedback.strengths?.length > 0 && (
                      <div>
                        <p className="text-xs text-green-400 mb-2 flex items-center gap-1"><CheckCircle size={12} /> Strengths</p>
                        <ul className="space-y-1">
                          {feedback.strengths.map((s, j) => (
                            <li key={j} className="text-sm text-gray-300 flex items-start gap-2">
                              <span className="text-green-400 mt-0.5">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.weaknesses?.length > 0 && (
                      <div>
                        <p className="text-xs text-red-400 mb-2 flex items-center gap-1"><XCircle size={12} /> Weaknesses</p>
                        <ul className="space-y-1">
                          {feedback.weaknesses.map((w, j) => (
                            <li key={j} className="text-sm text-gray-300 flex items-start gap-2">
                              <span className="text-red-400 mt-0.5">•</span> {w}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.missing_concepts?.length > 0 && (
                      <div>
                        <p className="text-xs text-yellow-400 mb-2">Missing Concepts</p>
                        <div className="flex flex-wrap gap-2">
                          {feedback.missing_concepts.map((c) => <Badge key={c} color="yellow">{c}</Badge>)}
                        </div>
                      </div>
                    )}

                    {feedback.improved_answer && (
                      <div>
                        <p className="text-xs text-primary-400 mb-2 flex items-center gap-1"><Lightbulb size={12} /> Suggested Answer</p>
                        <p className="text-sm text-gray-300 bg-primary-500/5 border border-primary-500/20 rounded-xl p-3 leading-relaxed">{feedback.improved_answer}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
