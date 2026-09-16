import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, XCircle, ChevronRight, RotateCcw, BookOpen, Layers, Target, Calculator } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import ProgressBar from '../../../components/ui/ProgressBar';

const CATEGORIES = [
  { id: 'Quantitative Aptitude', title: 'Quantitative Aptitude', desc: 'Numbers, percentages, ratios, probability, and word problems.', icon: Calculator, bg: 'bg-[#F4E8FF]', color: 'text-[#B625D6]' },
  { id: 'Logical Reasoning', title: 'Logical Reasoning', desc: 'Deductive logic, syllogisms, series, and pattern recognition.', icon: Layers, bg: 'bg-[#FCE7F8]', color: 'text-[#D946EF]' },
  { id: 'Data Interpretation', title: 'Data Interpretation', desc: 'Charts, tables, graphs, and analytical data reasoning.', icon: Target, bg: 'bg-[#ECFDF5]', color: 'text-emerald-600' },
  { id: 'Verbal Ability', title: 'Verbal Ability', desc: 'Vocabulary, grammar rules, reading comprehension, and analogies.', icon: BookOpen, bg: 'bg-[#EFF6FF]', color: 'text-blue-600' },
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
  const [phase, setPhase] = useState('setup');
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

  const startPractice = async (selectedSection) => {
    setPhase('loading');
    const finalConfig = selectedSection ? { ...config, section: selectedSection } : config;
    try {
      const res = await api.post('/aptitude/practice/start', finalConfig);
      setSession(res.data);
      setAnswers({});
      setCurrent(0);
      setPhase('active');
    } catch {
      toast.error('Failed to generate aptitude questions');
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
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
        
        {/* Spec #12 Header */}
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6]">PRACTICE MODULE</span>
          <h1 className="text-3xl font-extrabold text-[#151522] tracking-tight">Aptitude Practice</h1>
          <p className="text-sm text-[#5F6070] mt-1">Improve your quantitative, logical, and analytical reasoning skills.</p>
        </div>

        {/* Clean Category Cards (Spec #12) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {CATEGORIES.map(({ id, title, desc, icon: Icon, bg, color }) => (
            <div key={id} className="bg-white rounded-2xl p-6 border border-[#E9E7EF] shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mb-4`}>
                  <Icon size={22} className={color} />
                </div>
                <h3 className="text-base font-bold text-[#151522] mb-1">{title}</h3>
                <p className="text-xs text-[#5F6070] leading-relaxed mb-6">{desc}</p>
              </div>

              <Button onClick={() => startPractice(id)} variant="primary" size="sm" className="w-full">
                Start Practice →
              </Button>
            </div>
          ))}
        </div>

        {/* History */}
        {history.length > 0 && (
          <Card>
            <h2 className="font-bold text-[#151522] text-base mb-4">Past Aptitude Logs</h2>
            <div className="space-y-2">
              {history.slice(0, 5).map((h) => (
                <div key={h.id} className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAFAFC] border border-[#E9E7EF] text-xs">
                  <span className="font-bold text-[#151522]">{h.section || 'Mixed Aptitude'}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#B625D6] font-bold">{h.score}%</span>
                    <Badge color={h.score >= 70 ? 'green' : h.score >= 40 ? 'yellow' : 'red'} size="xs">
                      {h.score >= 70 ? 'Passed' : 'Average'}
                    </Badge>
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
          <div className="w-10 h-10 border-3 border-[#B625D6] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-[#151522]">Generating Aptitude Assessment with AI...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <Card className="text-center py-10" topGradient>
          <div className={`text-5xl font-black mb-2 ${result.score >= 70 ? 'text-emerald-600' : result.score >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
            {result.score}%
          </div>
          <p className="text-[#151522] font-bold text-base">{result.correct} of {result.total} Correct Answers</p>
          <p className="text-[#B625D6] text-xs font-bold mt-1">+{result.xp} XP Earned</p>
          <Button onClick={() => setPhase('setup')} variant="primary" className="mt-5">
            <RotateCcw size={14} /> Practice Again
          </Button>
        </Card>
      </motion.div>
    );
  }

  // Active Spec #12 Interface: Question 12 of 30, Progress bar, Options, Sublte timer
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl p-4 border border-[#E9E7EF] flex items-center justify-between">
        <div>
          <span className="text-xs font-extrabold text-[#B625D6] uppercase">Question {current + 1} of {questions.length}</span>
          <p className="text-xs text-[#5F6070]">{q?.section || 'Aptitude Practice'}</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#FAFAFC] px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-[#151522] border border-[#E9E7EF]">
          <Clock size={14} className="text-[#B625D6]" />
          <span>{timerDisplay}</span>
        </div>
      </div>

      <ProgressBar value={((current + 1) / questions.length) * 100} color="primary" size="sm" />

      <div className="bg-white rounded-3xl p-7 border border-[#E9E7EF] shadow-xs space-y-5">
        <p className="text-[#151522] text-lg font-bold leading-relaxed">{q?.question_text}</p>
        <div className="space-y-2.5">
          {q?.options?.map((opt, i) => (
            <button
              key={i}
              onClick={() => setAnswers((prev) => ({ ...prev, [current]: i }))}
              className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all text-xs sm:text-sm font-semibold cursor-pointer ${
                answers[current] === i
                  ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6]'
                  : 'bg-white border-[#E9E7EF] text-[#5F6070] hover:bg-slate-50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Button variant="secondary" size="sm" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
          Previous
        </Button>
        {current < questions.length - 1 ? (
          <Button size="sm" variant="primary" onClick={() => setCurrent((c) => c + 1)}>
            Next <ChevronRight size={14} />
          </Button>
        ) : (
          <Button size="sm" variant="primary" onClick={handleSubmit} loading={submitting}>Submit Test</Button>
        )}
      </div>
    </div>
  );
}
