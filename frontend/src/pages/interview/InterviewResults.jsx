import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Trophy, TrendingUp, TrendingDown, Clock, Target,
  ChevronDown, ChevronUp, Lightbulb, CheckCircle, XCircle, RotateCcw, Sparkles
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
import { RingProgress } from '../../components/ui/ProgressBar';
import { SkeletonCard } from '../../components/ui/Skeleton';

const scoreColor = (s) => s >= 7 ? 'text-emerald-700' : s >= 5 ? 'text-amber-700' : 'text-red-700';
const scoreBg = (s) => s >= 7 ? 'bg-emerald-50/60 border-emerald-200' : s >= 5 ? 'bg-amber-50/60 border-amber-200' : 'bg-red-50/60 border-red-200';

export default function InterviewResults() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    api.get(`/interview/sessions/${id}/results`)
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load interview report'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>;

  const { session, questions, analytics } = data;
  const score = parseFloat(session.total_score || 0);
  const score100 = Math.round(score * 10);
  const timeTaken = session.time_taken ? `${Math.floor(session.time_taken / 60)}m ${session.time_taken % 60}s` : 'N/A';

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">
      
      {/* Spec #17 Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6]">EVALUATION COMPLETE 🎉</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151522] tracking-tight">Here's How You Performed</h1>
          <p className="text-[#5F6070] text-xs mt-0.5">{session.role} · {session.company || 'General Practice'}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/interview/setup">
            <Button variant="primary" size="sm"><RotateCcw size={14} /> Practice Again</Button>
          </Link>
          <Link to="/history">
            <Button variant="secondary" size="sm">View History</Button>
          </Link>
        </div>
      </div>

      {/* Large Score Card (Spec #17: 78 / 100) */}
      <Card topGradient>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-2">
          <div className="flex items-center gap-6">
            <RingProgress value={score100} max={100} size={120} strokeWidth={9} color="#B625D6" trackColor="#F4E8FF">
              <span className="text-3xl font-black text-[#151522]">{score100}</span>
              <span className="text-[10px] text-[#8A8B98] font-bold uppercase">/ 100</span>
            </RingProgress>

            <div>
              <Badge color={score >= 7 ? 'green' : score >= 5 ? 'yellow' : 'red'} size="md">
                {score >= 8 ? 'Interview Ready' : score >= 6 ? 'Competent' : 'Needs Improvement'}
              </Badge>
              <h2 className="text-xl font-bold text-[#151522] mt-2">Overall Score Evaluation</h2>
              <p className="text-xs text-[#5F6070] mt-1 max-w-sm leading-relaxed">
                Evaluated by Groq LLaMA 3.3 70B across accuracy, clarity, and structural depth.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
            <div className="bg-[#FAFAFC] p-3.5 rounded-2xl border border-[#E9E7EF] text-center">
              <span className="text-[10px] text-[#8A8B98] uppercase font-bold">Total Qs</span>
              <p className="text-lg font-bold text-[#151522] mt-0.5">{questions.length}</p>
            </div>
            <div className="bg-[#FAFAFC] p-3.5 rounded-2xl border border-[#E9E7EF] text-center">
              <span className="text-[10px] text-[#8A8B98] uppercase font-bold">Duration</span>
              <p className="text-lg font-bold text-[#B625D6] mt-0.5">{timeTaken}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {analytics?.topicScores?.length > 0 && (
          <Card>
            <h2 className="font-bold text-[#151522] mb-4 flex items-center gap-2 text-base">
              <TrendingUp size={18} className="text-[#B625D6]" /> Topic Performance Scores
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.topicScores} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E9E7EF" />
                <XAxis type="number" domain={[0, 10]} tick={{ fill: '#8A8B98', fontSize: 11 }} />
                <YAxis type="category" dataKey="topic" tick={{ fill: '#8A8B98', fontSize: 11 }} width={90} />
                <Tooltip
                  contentStyle={{ background: '#FFFFFF', border: '1px solid #E9E7EF', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
                  itemStyle={{ color: '#B625D6' }}
                />
                <Bar dataKey="score" fill="#B625D6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {analytics?.topicScores?.length > 2 && (
          <Card>
            <h2 className="font-bold text-[#151522] mb-4 text-base">Performance Radar</h2>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={analytics.topicScores}>
                <PolarGrid stroke="#E9E7EF" />
                <PolarAngleAxis dataKey="topic" tick={{ fill: '#8A8B98', fontSize: 10 }} />
                <Radar dataKey="score" stroke="#B625D6" fill="#B625D6" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>

      {/* Strengths & Areas to Improve (Spec #17) */}
      {(analytics?.weakAreas?.length > 0 || analytics?.strongAreas?.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {analytics.strongAreas?.length > 0 && (
            <Card>
              <h3 className="font-bold text-emerald-700 flex items-center gap-2 mb-3 text-sm">
                <TrendingUp size={16} /> Strengths
              </h3>
              <div className="flex flex-wrap gap-2">
                {analytics.strongAreas.map((a) => <Badge key={a} color="green">{a}</Badge>)}
              </div>
            </Card>
          )}
          {analytics.weakAreas?.length > 0 && (
            <Card>
              <h3 className="font-bold text-red-700 flex items-center gap-2 mb-3 text-sm">
                <TrendingDown size={16} /> Areas to Improve
              </h3>
              <div className="flex flex-wrap gap-2">
                {analytics.weakAreas.map((a) => <Badge key={a} color="red">{a}</Badge>)}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* AI Recommendations (Spec #17) */}
      {analytics?.recommendations?.recommendations?.length > 0 && (
        <Card>
          <h2 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
            <Lightbulb size={18} className="text-amber-500" /> Recommended Next Steps
          </h2>
          <div className="space-y-2">
            {analytics.recommendations.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs text-[#5F6070]">
                <CheckCircle size={14} className="text-[#B625D6] mt-0.5 flex-shrink-0" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Detailed Question Feedback List */}
      <div>
        <h2 className="font-bold text-[#151522] mb-4 text-base">Question-by-Question AI Feedback</h2>
        <div className="space-y-3">
          {questions.map((q, i) => {
            const feedback = q.feedback || {};
            const isOpen = expanded[q.id];
            return (
              <div key={q.id} className={`bg-white rounded-2xl overflow-hidden border ${scoreBg(q.score || 0)} transition-all`}>
                <button
                  onClick={() => setExpanded((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="w-full flex items-center justify-between p-4 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-xs text-[#8A8B98] font-mono font-bold flex-shrink-0">Q{i + 1}</span>
                    <p className="text-xs font-bold text-[#151522] truncate">{q.question_text}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                    {q.category && <Badge color="primary" size="xs">{q.category}</Badge>}
                    <span className={`text-sm font-extrabold ${scoreColor(q.score || 0)}`}>
                      {q.score != null ? `${parseFloat(q.score).toFixed(1)}/10` : 'N/A'}
                    </span>
                    {isOpen ? <ChevronUp size={16} className="text-[#8A8B98]" /> : <ChevronDown size={16} className="text-[#8A8B98]" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 space-y-4 border-t border-[#E9E7EF] pt-4 bg-white">
                    {q.user_answer && (
                      <div>
                        <p className="text-xs font-bold text-[#8A8B98] uppercase tracking-wider mb-1">Your Response</p>
                        <p className="text-xs text-[#5F6070] bg-[#FAFAFC] rounded-xl p-3.5 leading-relaxed border border-[#E9E7EF]">{q.user_answer}</p>
                      </div>
                    )}

                    {feedback.strengths?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-emerald-700 mb-2 flex items-center gap-1"><CheckCircle size={13} /> Key Strengths</p>
                        <ul className="space-y-1">
                          {feedback.strengths.map((s, j) => (
                            <li key={j} className="text-xs text-[#5F6070] flex items-start gap-2">
                              <span className="text-emerald-600">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.weaknesses?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-red-700 mb-2 flex items-center gap-1"><XCircle size={13} /> Identified Weaknesses</p>
                        <ul className="space-y-1">
                          {feedback.weaknesses.map((w, j) => (
                            <li key={j} className="text-xs text-[#5F6070] flex items-start gap-2">
                              <span className="text-red-600">•</span> {w}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.improved_answer && (
                      <div>
                        <p className="text-xs font-bold text-[#B625D6] mb-2 flex items-center gap-1"><Lightbulb size={13} /> Model Answer</p>
                        <p className="text-xs text-[#151522] bg-[#F4E8FF]/50 border border-purple-200/60 rounded-xl p-3.5 leading-relaxed">{feedback.improved_answer}</p>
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
