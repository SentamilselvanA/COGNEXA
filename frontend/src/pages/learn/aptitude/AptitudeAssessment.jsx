import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Clock, ChevronRight, CheckCircle, Trophy } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../../components/ui/Button';
import ProgressBar from '../../../components/ui/ProgressBar';

const SECTION_COLORS = {
  'Quantitative Aptitude': 'text-blue-600',
  'Logical Reasoning': 'text-[#B625D6]',
  'Verbal Ability': 'text-emerald-600',
  'Data Interpretation': 'text-amber-600',
  'Analytical Reasoning': 'text-[#D946EF]',
};

const SECTION_BGS = {
  'Quantitative Aptitude': 'bg-[#EFF6FF]',
  'Logical Reasoning': 'bg-[#F4E8FF]',
  'Verbal Ability': 'bg-[#ECFDF5]',
  'Data Interpretation': 'bg-[#FFFBEB]',
  'Analytical Reasoning': 'bg-[#FCE7F8]',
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
  const [phase, setPhase] = useState('intro');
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
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center px-4">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#B625D6]/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-40 w-80 h-80 bg-[#D946EF]/6 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 border border-[#E9E7EF] shadow-lg text-center relative z-10"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B625D6] to-[#D946EF] rounded-t-3xl" />
          <div className="w-20 h-20 rounded-2xl bg-[#F4E8FF] flex items-center justify-center mx-auto mb-6">
            <Brain size={40} className="text-[#B625D6]" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#151522] mb-3 tracking-tight">Initial Aptitude Assessment</h1>
          <p className="text-[#5F6070] text-sm mb-8 leading-relaxed max-w-lg mx-auto">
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
              <div key={section} className={`flex items-center gap-3 ${SECTION_BGS[section] || 'bg-slate-50'} rounded-xl p-3 border border-[#E9E7EF]`}>
                <CheckCircle size={16} className={SECTION_COLORS[section]} />
                <div>
                  <p className="text-sm font-bold text-[#151522]">{section}</p>
                  <p className="text-xs text-[#8A8B98]">{count}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-[#5F6070] font-semibold mb-8">
            <span className="flex items-center gap-1.5"><Clock size={14} className="text-[#B625D6]" /> ~30 minutes</span>
            <span className="flex items-center gap-1.5"><Brain size={14} className="text-[#B625D6]" /> 30 questions</span>
            <span className="flex items-center gap-1.5"><Trophy size={14} className="text-amber-500" /> Earn 50+ XP</span>
          </div>

          <Button onClick={startAssessment} size="lg" variant="primary" className="w-full">
            Start Assessment <ChevronRight size={18} />
          </Button>
        </motion.div>
      </div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-[#B625D6] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#151522] font-bold text-sm">Generating your assessment with AI...</p>
          <p className="text-[#5F6070] text-xs mt-1">This may take a moment</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    const levelColors = { Beginner: 'text-emerald-600', Intermediate: 'text-amber-600', Advanced: 'text-orange-600', Expert: 'text-red-600' };
    const levelBgs = { Beginner: 'bg-emerald-50', Intermediate: 'bg-amber-50', Advanced: 'bg-orange-50', Expert: 'bg-red-50' };
    return (
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full bg-white rounded-3xl p-8 border border-[#E9E7EF] shadow-lg text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B625D6] to-[#D946EF]" />
          <div className="w-20 h-20 rounded-full bg-[#F4E8FF] flex items-center justify-center mx-auto mb-6">
            <Trophy size={40} className="text-[#B625D6]" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#151522] mb-2 tracking-tight">Assessment Complete! 🎉</h1>
          <p className="text-[#5F6070] text-sm mb-8">Here's your performance breakdown</p>

          <div className={`${levelBgs[result.assignedLevel] || 'bg-[#F4E8FF]'} rounded-2xl p-6 mb-6 border border-[#E9E7EF]`}>
            <p className="text-[#5F6070] text-xs font-bold uppercase tracking-wider mb-1">Your Level</p>
            <p className={`text-5xl font-black mb-2 ${levelColors[result.assignedLevel]}`}>{result.assignedLevel}</p>
            <p className="text-2xl font-bold text-[#151522]">{result.overallScore}% Overall Score</p>
            <p className="text-[#B625D6] text-xs font-bold mt-1">+{result.xp} XP Earned</p>
          </div>

          <div className="space-y-3 mb-8 text-left">
            {Object.entries(result.sectionScores || {}).map(([section, data]) => (
              <div key={section}>
                <div className="flex justify-between text-xs mb-1">
                  <span className={`font-bold ${SECTION_COLORS[section] || 'text-[#5F6070]'}`}>{section}</span>
                  <span className="text-[#151522] font-bold">{data.correct}/{data.total} ({data.score}%)</span>
                </div>
                <ProgressBar value={data.score} color={data.score >= 70 ? 'green' : data.score >= 40 ? 'yellow' : 'red'} />
              </div>
            ))}
          </div>

          <Button onClick={() => navigate('/learn')} size="lg" variant="primary" className="w-full">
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
    <div className="min-h-screen bg-[#FAFAFC] px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header */}
        <div className="bg-white rounded-2xl p-4 border border-[#E9E7EF] flex items-center justify-between">
          <div>
            <p className={`text-xs font-extrabold uppercase tracking-wider ${SECTION_COLORS[currentSection] || 'text-[#B625D6]'}`}>{currentSection}</p>
            <p className="text-xs text-[#5F6070]">Question {current + 1} of {questions.length}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[#FAFAFC] border border-[#E9E7EF] px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-[#151522]">
              <Clock size={14} className="text-[#B625D6]" />
              <span>{timerDisplay}</span>
            </div>
            <span className="text-xs text-[#5F6070] font-semibold">{Object.keys(answers).length}/{questions.length} answered</span>
          </div>
        </div>

        <ProgressBar value={progress} color="primary" size="sm" />

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl p-7 border border-[#E9E7EF] shadow-xs space-y-5"
          >
            <p className="text-[#151522] text-lg font-bold leading-relaxed">{q?.question_text}</p>

            <div className="space-y-2.5">
              {q?.options?.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all text-sm font-semibold cursor-pointer ${
                    answers[current] === i
                      ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6]'
                      : 'bg-white border-[#E9E7EF] text-[#5F6070] hover:bg-slate-50'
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
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                  i === current ? 'bg-[#B625D6] border-[#B625D6] text-white' :
                  answers[i] !== undefined ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                  'bg-white border-[#E9E7EF] text-[#5F6070] hover:border-[#D8D6E2]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {current < questions.length - 1 ? (
            <Button size="sm" variant="primary" onClick={() => setCurrent((c) => c + 1)}>
              Next <ChevronRight size={14} />
            </Button>
          ) : (
            <Button size="sm" variant="primary" onClick={handleSubmit} loading={submitting}>
              Submit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
