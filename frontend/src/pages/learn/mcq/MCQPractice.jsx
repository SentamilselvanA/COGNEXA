import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, XCircle, ChevronRight, RotateCcw, Cpu, BarChart2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../../../lib/api';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import ProgressBar from '../../../components/ui/ProgressBar';

const TOPICS = [
  'Operating Systems', 'DBMS', 'Computer Networks', 'OOP',
  'Java', 'Python', 'C++', 'SQL', 'React', 'Node.js',
  'JavaScript', 'System Design', 'Git', 'Linux',
];

function useTimer(running) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return { seconds, display: fmt(seconds) };
}

export default function MCQPractice() {
  const [phase, setPhase] = useState('setup');
  const [config, setConfig] = useState({ topic: '', difficulty: 'Medium', count: 10 });
  const [session, setSession] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [bookmarks, setBookmarks] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [analytics, setAnalytics] = useState([]);
  const { seconds, display: timerDisplay } = useTimer(phase === 'active');

  useEffect(() => {
    api.get('/mcq/analytics').then((r) => setAnalytics(r.data)).catch(() => {});
  }, [phase]);

  const startSession = async () => {
    if (!config.topic) return toast.error('Select a topic');
    setPhase('loading');
    try {
      const res = await api.post('/mcq/sessions', config);
      setSession(res.data);
      setAnswers({});
      setBookmarks({});
      setCurrent(0);
      setPhase('active');
    } catch {
      toast.error('Failed to generate questions');
      setPhase('setup');
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await api.post('/mcq/sessions/submit', {
        sessionId: session.id,
        answers,
        timeTaken: seconds,
      });
      setResult(res.data);
      setPhase('result');
    } catch {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const questions = session?.questions || [];
  const q = questions[current];

  if (phase === 'setup') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Cpu size={24} className="text-primary-400" /> Technical MCQ Practice
          </h1>
          <p className="text-gray-400 text-sm mt-1">Test your knowledge across CS fundamentals and technologies</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <h2 className="font-semibold text-white mb-4">Select Topic & Configuration</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-300 block mb-2">Topic *</label>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((t) => (
                      <button
                        key={t}
                        onClick={() => setConfig((c) => ({ ...c, topic: t }))}
                        className={`px-3 py-1.5 rounded-xl text-sm border transition-all ${config.topic === t ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-300 block mb-2">Difficulty</label>
                  <div className="flex gap-2">
                    {['Easy', 'Medium', 'Hard'].map((d) => (
                      <button
                        key={d}
                        onClick={() => setConfig((c) => ({ ...c, difficulty: d }))}
                        className={`px-3 py-1.5 rounded-xl text-sm border transition-all ${config.difficulty === d ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-300 block mb-2">Questions</label>
                  <div className="flex gap-2">
                    {[5, 10, 15, 20].map((n) => (
                      <button
                        key={n}
                        onClick={() => setConfig((c) => ({ ...c, count: n }))}
                        className={`px-3 py-1.5 rounded-xl text-sm border transition-all ${config.count === n ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <Button onClick={startSession} className="mt-5 w-full">
                Start MCQ Session <ChevronRight size={16} />
              </Button>
            </Card>
          </div>

          {analytics.length > 0 && (
            <Card>
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <BarChart2 size={16} className="text-primary-400" /> Topic Analytics
              </h2>
              <div className="space-y-2">
                {analytics.slice(0, 6).map((a) => (
                  <div key={a.topic}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400 truncate">{a.topic}</span>
                      <span className="text-white font-medium">{Math.round(a.avg_score)}%</span>
                    </div>
                    <ProgressBar value={a.avg_score} size="sm" color={a.avg_score >= 70 ? 'green' : a.avg_score >= 40 ? 'yellow' : 'red'} />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </motion.div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white">Generating {config.topic} questions...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <Card className="text-center">
          <p className="text-gray-400 text-sm mb-1">{config.topic} · {config.difficulty}</p>
          <div className={`text-5xl font-bold mb-2 ${result.score >= 70 ? 'text-green-400' : result.score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
            {result.score}%
          </div>
          <p className="text-white">{result.correct}/{result.total} Correct · +{result.xp} XP</p>
          <div className="flex gap-2 justify-center mt-4">
            <Button onClick={() => setPhase('setup')} variant="secondary" size="sm">
              <RotateCcw size={14} /> New Session
            </Button>
          </div>
        </Card>

        <div className="space-y-3">
          {result.detailedResults?.map((q, i) => (
            <div key={i} className={`glass rounded-xl p-4 border ${q.is_correct ? 'border-green-500/20' : 'border-red-500/20'}`}>
              <div className="flex items-start gap-3">
                {q.is_correct ? <CheckCircle size={16} className="text-green-400 mt-0.5 flex-shrink-0" /> : <XCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />}
                <div className="flex-1">
                  <p className="text-sm text-white mb-2">{q.question_text}</p>
                  <div className="space-y-1">
                    {q.options?.map((opt, j) => (
                      <div key={j} className={`text-xs px-3 py-1.5 rounded-lg ${j === q.correct_option ? 'bg-green-500/15 text-green-300' : j === q.user_answer && !q.is_correct ? 'bg-red-500/15 text-red-300' : 'text-gray-500'}`}>
                        {opt}{j === q.correct_option && ' ✓'}{j === q.user_answer && !q.is_correct && ' ✗'}
                      </div>
                    ))}
                  </div>
                  {q.explanation && <p className="text-xs text-gray-400 mt-2 bg-white/3 rounded-lg p-2">{q.explanation}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  // Active
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Badge color="primary">{config.topic}</Badge>
          <span className="text-xs text-gray-500 ml-2">Q{current + 1}/{questions.length}</span>
        </div>
        <div className="flex items-center gap-1.5 glass px-3 py-1.5 rounded-xl text-sm">
          <Clock size={14} className="text-primary-400" />
          <span className="text-white font-mono">{timerDisplay}</span>
        </div>
      </div>

      <ProgressBar value={((current + 1) / questions.length) * 100} />

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="glass rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Badge color={q?.difficulty === 'Easy' ? 'green' : q?.difficulty === 'Hard' ? 'red' : 'yellow'}>{q?.difficulty}</Badge>
          </div>
          <p className="text-white text-lg font-medium leading-relaxed">{q?.question_text}</p>
          <div className="space-y-2">
            {q?.options?.map((opt, i) => (
              <button
                key={i}
                onClick={() => setAnswers((prev) => ({ ...prev, [current]: i }))}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm ${answers[current] === i ? 'bg-primary-500/20 border-primary-500/60 text-primary-200' : 'bg-white/3 border-white/10 text-gray-300 hover:bg-white/8 hover:border-white/20'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <Button variant="secondary" size="sm" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>Previous</Button>
        {current < questions.length - 1
          ? <Button size="sm" onClick={() => setCurrent((c) => c + 1)}>Next <ChevronRight size={14} /></Button>
          : <Button size="sm" onClick={handleSubmit} loading={submitting}>Submit</Button>}
      </div>
    </div>
  );
}
