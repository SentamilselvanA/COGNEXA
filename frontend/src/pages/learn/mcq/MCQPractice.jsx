import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, XCircle, ChevronRight, RotateCcw, Cpu, BarChart2, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import ProgressBar from '../../../components/ui/ProgressBar';

const TOPICS = [
  'DSA', 'OOP', 'DBMS', 'Operating Systems',
  'Computer Networks', 'Java', 'C++', 'Python',
  'JavaScript', 'SQL', 'System Design', 'Git',
];

const PASTEL_BGS = ['bg-[#F4E8FF]', 'bg-[#FCE7F8]', 'bg-[#ECFDF5]', 'bg-[#EFF6FF]', 'bg-[#FFFBEB]'];
const PASTEL_TEXTS = ['text-[#B625D6]', 'text-[#D946EF]', 'text-emerald-600', 'text-blue-600', 'text-amber-600'];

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
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [analytics, setAnalytics] = useState([]);
  const { seconds, display: timerDisplay } = useTimer(phase === 'active');

  useEffect(() => {
    api.get('/mcq/analytics').then((r) => setAnalytics(r.data)).catch(() => {});
  }, [phase]);

  const startSession = async (selectedTopic) => {
    const finalTopic = selectedTopic || config.topic;
    if (!finalTopic) return toast.error('Please select a topic');
    setPhase('loading');
    try {
      const res = await api.post('/mcq/sessions', { ...config, topic: finalTopic });
      setSession(res.data);
      setAnswers({});
      setCurrent(0);
      setPhase('active');
    } catch {
      toast.error('Failed to generate MCQ questions');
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
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
        
        {/* Spec #13 Header */}
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6]">CS FUNDAMENTALS</span>
          <h1 className="text-3xl font-extrabold text-[#151522] tracking-tight">Technical MCQs</h1>
          <p className="text-sm text-[#5F6070] mt-1">Test and strengthen your computer science fundamentals with adaptive MCQs.</p>
        </div>

        {/* Clean Topic Cards Grid with Pastel Icon Containers (Spec #13) */}
        <div>
          <h2 className="font-bold text-[#151522] text-base mb-4">Select Computer Science Topic</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {TOPICS.map((topic, idx) => {
              const bg = PASTEL_BGS[idx % PASTEL_BGS.length];
              const color = PASTEL_TEXTS[idx % PASTEL_TEXTS.length];
              return (
                <button
                  key={topic}
                  onClick={() => startSession(topic)}
                  className="bg-white p-5 rounded-2xl border border-[#E9E7EF] shadow-xs hover:shadow-md hover:-translate-y-1 transition-all text-left cursor-pointer group"
                >
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                    <Cpu size={18} className={color} />
                  </div>
                  <h3 className="font-bold text-[#151522] text-sm group-hover:text-[#B625D6] transition-colors">{topic}</h3>
                  <span className="text-[10px] text-[#8A8B98] font-bold uppercase tracking-wider block mt-1">Start Quiz →</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Topic Analytics */}
        {analytics.length > 0 && (
          <Card>
            <h2 className="font-bold text-[#151522] text-base mb-4 flex items-center gap-2">
              <BarChart2 size={16} className="text-[#B625D6]" /> Topic Analytics History
            </h2>
            <div className="space-y-3">
              {analytics.slice(0, 6).map((a) => (
                <div key={a.topic}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-[#151522]">{a.topic}</span>
                    <span className="font-bold text-[#B625D6]">{Math.round(a.avg_score)}%</span>
                  </div>
                  <ProgressBar value={a.avg_score} size="xs" color="primary" />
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
          <p className="text-xs font-bold text-[#151522]">Generating MCQ set with AI...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
        <Card className="text-center py-10" topGradient>
          <p className="text-xs font-bold text-[#8A8B98] uppercase tracking-wider mb-1">{config.topic} Evaluation</p>
          <div className={`text-5xl font-black mb-2 ${result.score >= 70 ? 'text-emerald-600' : result.score >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
            {result.score}%
          </div>
          <p className="text-[#151522] font-bold text-base">{result.correct} of {result.total} Correct · +{result.xp} XP Earned</p>
          <Button onClick={() => setPhase('setup')} variant="primary" className="mt-5">
            <RotateCcw size={14} /> New Session
          </Button>
        </Card>
      </motion.div>
    );
  }

  // Active MCQ Interface (Spec #13: Question 8 / 20, Options A B C D, [Previous] [Next])
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl p-4 border border-[#E9E7EF] flex items-center justify-between">
        <div>
          <span className="text-xs font-extrabold text-[#B625D6] uppercase">Question {current + 1} / {questions.length}</span>
          <p className="text-xs text-[#5F6070]">{session?.topic || config.topic}</p>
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
          {q?.options?.map((opt, i) => {
            const letter = String.fromCharCode(65 + i);
            const isSelected = answers[current] === i;
            return (
              <button
                key={i}
                onClick={() => setAnswers((prev) => ({ ...prev, [current]: i }))}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all text-xs sm:text-sm font-semibold cursor-pointer flex items-center gap-3 ${
                  isSelected
                    ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6]'
                    : 'bg-white border-[#E9E7EF] text-[#5F6070] hover:bg-slate-50'
                }`}
              >
                <span className={`w-6 h-6 rounded-lg font-bold text-xs flex items-center justify-center flex-shrink-0 ${
                  isSelected ? 'bg-[#B625D6] text-white' : 'bg-slate-100 text-[#5F6070]'
                }`}>
                  {letter}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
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
          <Button size="sm" variant="primary" onClick={handleSubmit} loading={submitting}>Submit Quiz</Button>
        )}
      </div>
    </div>
  );
}
