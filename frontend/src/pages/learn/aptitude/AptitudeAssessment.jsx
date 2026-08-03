import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Clock, ChevronRight, CheckCircle, AlertCircle, Trophy } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../../components/ui/Button';
import ProgressBar from '../../../components/ui/ProgressBar';

const SECTION_COLORS = {
  'Quantitative Aptitude': 'text-blue-400',
  'Logical Reasoning': 'text-purple-400',
  'Verbal Ability': 'text-green-400',
  'Data Interpretation': 'text-yellow-400',
  'Analytical Reasoning': 'text-pink-400',
};

function useTimer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return { seconds, display: fmt(seconds) };
}

export default function AptitudeAssessment() {
  const [phase, setPhase] = useState('intro'); // intro | loading | active | result
  const [assessment, setAssessment] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { seconds, display: timerDisplay } = useTimer();
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const startAssessment = async () => {
    setPhase('loading');
    try {
      const res = await api.post('/aptitude/assessment/start');
      setAssessment(res.data);
      setPhase('active');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start assessment');
      setPhase('intro');
    }
  };

  const handleAnswer = (idx) => {
    setAnswers((prev) => ({ ...prev, [current]: idx }));
  };

  const handleSubmit = async () => {
    const unanswered = assessment.questions.length - Object.keys(answers).length;
    if (unanswered > 0 && !confirm(`${unanswered} questions unanswered. Submit anyway?`)) return;

    setSubmitting(true);
    try {
      const res = await api.post('/aptitude/assessment/submit', {
        assessmentId: assessment.id,
        answers,
        timeTaken: seconds,
      });
      setResult(res.data);
      updateUser({ user_level: res.data.assignedLevel, assessment_completed: true });
      setPhase('result');
    } catch {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const questions = assessment?.questions || [];
  const q = questions[current];

  if (phase === 'intro') {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-40 w-80 h-80 bg-accent-600/15 rounded-full blur-3xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full glass rounded-2xl p-8 text-center relative z-10"
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center mx-auto mb-6">
            <Brain size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">Initial Aptitude Assessment</h1>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Before we personalize your learning journey, complete this one-time assessment. 
            Your results will determine your starting level and customize your daily practice plan.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 text-left">
            {[
              ['Quantitative Aptitude', '6 questions'],
              ['Logical Reasoning', '6 questions'],
              ['Verbal Ability', '6 questions'],
              ['Data Interpretation', '6 questions'],
              ['Analytical Reasoning', '6 questions'],
            ].map(([section, count]) => (
              <div key={section} className="flex items-center gap-3 glass rounded-xl p-3">
                <CheckCircle size={16} className={SECTION_COLORS[section]} />
                <div>
                  <p className="text-sm font-medium text-white">{section}</p>
                  <p className="text-xs text-gray-500">{count}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-6 text-sm text-gray-400 mb-8">
            <span className="flex items-center gap-1"><Clock size={14} /> ~30 minutes</span>
            <span className="flex items-center gap-1"><Brain size={14} /> 30 questions</span>
            <span className="flex items-center gap-1"><Trophy size={14} /> Earn 50+ XP</span>
          </div>

          <Button onClick={startAssessment} size="lg" className="w-full">
            Start Assessment <ChevronRight size={18} />
          </Button>
        </motion.div>
      </div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white font-medium">Generating your assessment with AI...</p>
          <p className="text-gray-400 text-sm mt-1">This may take a moment</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    const levelColors = { Beginner: 'text-green-400', Intermediate: 'text-yellow-400', Advanced: 'text-orange-400', Expert: 'text-red-400' };
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full glass rounded-2xl p-8 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center mx-auto mb-6">
            <Trophy size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Assessment Complete!</h1>
          <p className="text-gray-400 mb-8">Here's your performance breakdown</p>

          <div className="glass rounded-2xl p-6 mb-6">
            <p className="text-gray-400 text-sm mb-1">Your Level</p>
            <p className={`text-5xl font-bold mb-2 ${levelColors[result.assignedLevel]}`}>{result.assignedLevel}</p>
            <p className="text-2xl font-bold text-white">{result.overallScore}% Overall Score</p>
            <p className="text-gray-400 text-sm mt-1">+{result.xp} XP Earned</p>
          </div>

          <div className="space-y-3 mb-8">
            {Object.entries(result.sectionScores || {}).map(([section, data]) => (
              <div key={section}>
                <div className="flex justify-between text-sm mb-1">
                  <span className={SECTION_COLORS[section] || 'text-gray-300'}>{section}</span>
                  <span className="text-white font-medium">{data.correct}/{data.total} ({data.score}%)</span>
                </div>
                <ProgressBar value={data.score} color={data.score >= 70 ? 'green' : data.score >= 40 ? 'yellow' : 'red'} />
              </div>
            ))}
          </div>

          <Button onClick={() => navigate('/learn')} size="lg" className="w-full">
            Start Learning Journey <ChevronRight size={18} />
          </Button>
        </motion.div>
      </div>
    );
  }

  // Active assessment
  const progress = ((current + 1) / questions.length) * 100;
  const currentSection = q?.section;

  return (
    <div className="min-h-screen gradient-bg px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium ${SECTION_COLORS[currentSection] || 'text-primary-400'}`}>{currentSection}</p>
            <p className="text-xs text-gray-500">Question {current + 1} of {questions.length}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 glass px-3 py-1.5 rounded-xl text-sm">
              <Clock size={14} className="text-primary-400" />
              <span className="text-white font-mono">{timerDisplay}</span>
            </div>
            <span className="text-sm text-gray-400">{Object.keys(answers).length}/{questions.length} answered</span>
          </div>
        </div>

        <ProgressBar value={progress} />

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="glass rounded-2xl p-6 space-y-5"
          >
            <p className="text-white text-lg font-medium leading-relaxed">{q?.question_text}</p>

            <div className="space-y-3">
              {q?.options?.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm ${
                    answers[current] === i
                      ? 'bg-primary-500/20 border-primary-500/60 text-primary-200'
                      : 'bg-white/3 border-white/10 text-gray-300 hover:bg-white/8 hover:border-white/20'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
            Previous
          </Button>

          <div className="flex gap-1 flex-wrap justify-center max-w-xs">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                  i === current ? 'bg-primary-500 text-white' :
                  answers[i] !== undefined ? 'bg-green-500/30 text-green-300' :
                  'bg-white/5 text-gray-500 hover:bg-white/10'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {current < questions.length - 1 ? (
            <Button size="sm" onClick={() => setCurrent((c) => c + 1)}>
              Next <ChevronRight size={14} />
            </Button>
          ) : (
            <Button size="sm" onClick={handleSubmit} loading={submitting}>
              Submit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
