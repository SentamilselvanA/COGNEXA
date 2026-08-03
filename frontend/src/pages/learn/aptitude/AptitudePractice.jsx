import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, XCircle, ChevronRight, RotateCcw, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import ProgressBar from '../../../components/ui/ProgressBar';
import { SkeletonCard } from '../../../components/ui/Skeleton';

const SECTIONS = [
  'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability',
  'Data Interpretation', 'Analytical Reasoning',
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

export default function AptitudePractice() {
  const [phase, setPhase] = useState('setup'); // setup | loading | active | result
  const [config, setConfig] = useState({ section: '', difficulty: 'Mixed', count: 10 });
  const [session, setSession] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState([]);
  const { seconds, display: timerDisplay } = useTimer(phase === 'active');

  useEffect(() => {
    api.get('/aptitude/history').then((r) => setHistory(r.data)).catch(() => {});
  }, [phase]);

  const startPractice = async () => {
    setPhase('loading');
    try {
      const res = await api.post('/aptitude/practice/start', config);
      setSession(res.data);
      setAnswers({});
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
      const res = await api.post('/aptitude/practice/submit', {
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
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen size={24} className="text-primary-400" /> Aptitude Practice
          </h1>
          <p className="text-gray-400 text-sm mt-1">Practice quantitative, logical, and verbal aptitude</p>
        </div>

        <Card>
          <h2 className="font-semibold text-white mb-4">Configure Practice Session</h2>
          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-2">Section</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setConfig((c) => ({ ...c, section: '' }))}
                  className={`px-3 py-1.5 rounded-xl text-sm border transition-all ${!config.section ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
                >
                  Mixed
                </button>
                {SECTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setConfig((c) => ({ ...c, section: s }))}
                    className={`px-3 py-1.5 rounded-xl text-sm border transition-all ${config.section === s ? 'bg-primary-500/20 border-primary-500/50 text-primary-300' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-300 block mb-2">Difficulty</label>
              <div className="flex gap-2">
                {['Easy', 'Medium', 'Hard', 'Mixed'].map((d) => (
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
              <label className="text-sm font-medium text-gray-300 block mb-2">Number of Questions</label>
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
          <Button onClick={startPractice} className="mt-6 w-full" size="lg">
            Generate Questions <ChevronRight size={16} />
          </Button>
        </Card>

        {history.length > 0 && (
          <Card>
            <h2 className="font-semibold text-white mb-4">Recent Sessions</h2>
            <div className="space-y-2">
              {history.slice(0, 5).map((h) => (
                <div key={h.id} className="flex items-center justify-between p-3 rounded-xl bg-white/3 text-sm">
                  <span className="text-gray-300">{h.section || 'Mixed'}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-primary-300 font-medium">{h.score}%</span>
                    <Badge color={h.score >= 70 ? 'green' : h.score >= 40 ? 'yellow' : 'red'}>
                      {h.score >= 70 ? 'Good' : h.score >= 40 ? 'Average' : 'Needs Work'}
                    </Badge>
                    <span className="text-gray-500">{new Date(h.completed_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </motion.div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-white">Generating questions with AI...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <Card className="text-center">
          <div className={`text-5xl font-bold mb-2 ${result.score >= 70 ? 'text-green-400' : result.score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
            {result.score}%
          </div>
          <p className="text-white font-semibold text-lg">{result.correct}/{result.total} Correct</p>
          <p className="text-primary-300 text-sm mt-1">+{result.xp} XP Earned</p>
          <Button onClick={() => setPhase('setup')} variant="secondary" className="mt-4">
            <RotateCcw size={14} /> Practice Again
          </Button>
        </Card>

        <div className="space-y-3">
          {result.detailedResults?.map((q, i) => (
            <div key={i} className={`glass rounded-xl p-4 border ${q.is_correct ? 'border-green-500/20' : 'border-red-500/20'}`}>
              <div className="flex items-start gap-3">
                {q.is_correct
                  ? <CheckCircle size={18} className="text-green-400 flex-shrink-0 mt-0.5" />
                  : <XCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />}
                <div className="flex-1">
                  <p className="text-sm text-white mb-2">{q.question_text}</p>
                  <div className="space-y-1">
                    {q.options?.map((opt, j) => (
                      <div
                        key={j}
                        className={`text-xs px-3 py-1.5 rounded-lg ${
                          j === q.correct_option ? 'bg-green-500/15 text-green-300' :
                          j === q.user_answer && !q.is_correct ? 'bg-red-500/15 text-red-300' :
                          'text-gray-500'
                        }`}
                      >
                        {opt}
                        {j === q.correct_option && ' ✓'}
                        {j === q.user_answer && !q.is_correct && ' ✗'}
                      </div>
                    ))}
                  </div>
                  {q.explanation && (
                    <p className="text-xs text-gray-400 mt-2 bg-white/3 rounded-lg p-2">{q.explanation}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  // Active session
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">Question {current + 1} of {questions.length}</p>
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
            <Badge color="primary">{q?.section}</Badge>
            <Badge color={q?.difficulty === 'Easy' ? 'green' : q?.difficulty === 'Hard' ? 'red' : 'yellow'}>{q?.difficulty}</Badge>
          </div>
          <p className="text-white text-lg font-medium leading-relaxed">{q?.question_text}</p>
          <div className="space-y-2">
            {q?.options?.map((opt, i) => (
              <button
                key={i}
                onClick={() => setAnswers((prev) => ({ ...prev, [current]: i }))}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm ${
                  answers[current] === i
                    ? 'bg-primary-500/20 border-primary-500/60 text-primary-200'
                    : 'bg-white/3 border-white/10 text-gray-300 hover:bg-white/8 hover:border-white/20'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <Button variant="secondary" size="sm" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
          Previous
        </Button>
        {current < questions.length - 1 ? (
          <Button size="sm" onClick={() => setCurrent((c) => c + 1)}>
            Next <ChevronRight size={14} />
          </Button>
        ) : (
          <Button size="sm" onClick={handleSubmit} loading={submitting}>Submit</Button>
        )}
      </div>
    </div>
  );
}
