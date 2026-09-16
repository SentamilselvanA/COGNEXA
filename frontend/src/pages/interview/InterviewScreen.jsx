import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, SkipForward, Bookmark,
  BookmarkCheck, Clock, Send, AlertCircle, FileEdit, CheckCircle2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import Badge from '../../components/ui/Badge';
import { SkeletonCard } from '../../components/ui/Skeleton';

const difficultyColor = { Easy: 'green', Medium: 'yellow', Hard: 'red' };

function useTimer(started) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started]);
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return fmt(seconds);
}

export default function InterviewScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [bookmarks, setBookmarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [savingStatus, setSavingStatus] = useState('saved');
  const saveTimeout = useRef({});
  const timer = useTimer(!!session);

  useEffect(() => {
    api.get(`/interview/sessions/${id}`)
      .then((res) => {
        setSession(res.data.session);
        setQuestions(res.data.questions);
        const savedAnswers = {};
        const savedBookmarks = {};
        res.data.questions.forEach((q) => {
          if (q.user_answer) savedAnswers[q.id] = q.user_answer;
          if (q.is_bookmarked) savedBookmarks[q.id] = true;
        });
        setAnswers(savedAnswers);
        setBookmarks(savedBookmarks);
      })
      .catch(() => { toast.error('Session not found'); navigate('/history'); })
      .finally(() => setLoading(false));
  }, [id]);

  const saveAnswer = useCallback((questionId, answer) => {
    setSavingStatus('saving');
    clearTimeout(saveTimeout.current[questionId]);
    saveTimeout.current[questionId] = setTimeout(() => {
      api.put(`/interview/questions/${questionId}/answer`, { answer })
        .then(() => setSavingStatus('saved'))
        .catch(() => setSavingStatus('error'));
    }, 800);
  }, []);

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    saveAnswer(questionId, value);
  };

  const toggleBookmark = async (questionId) => {
    const newVal = !bookmarks[questionId];
    setBookmarks((prev) => ({ ...prev, [questionId]: newVal }));
    await api.put(`/interview/questions/${questionId}/answer`, {
      answer: answers[questionId] || '',
      isBookmarked: newVal,
    }).catch(() => {});
  };

  const handleSkip = () => {
    if (current < questions.length - 1) setCurrent((c) => c + 1);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      for (const [qId, answer] of Object.entries(answers)) {
        clearTimeout(saveTimeout.current[qId]);
        await api.put(`/interview/questions/${qId}/answer`, { answer }).catch(() => {});
      }
      toast.loading('AI is evaluating your answers...', { id: 'eval' });
      await api.post(`/interview/sessions/${id}/submit`);
      toast.success('Evaluation complete!', { id: 'eval' });
      navigate(`/interview/${id}/results`);
    } catch {
      toast.error('Submission failed', { id: 'eval' });
      setSubmitting(false);
    }
  };

  if (loading) return <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>;

  const q = questions[current];
  const answeredCount = Object.values(answers).filter((a) => a?.trim()).length;
  const currentAnswerLength = (answers[q?.id] || '').length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Spec #16 Header: Cognexa AI Interview, Question 4 / 10, Timer, Progress */}
      <div className="bg-white rounded-2xl p-5 border border-[#E9E7EF] shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="text-xs font-bold text-[#B625D6] uppercase tracking-wider block">Cognexa AI Interview</span>
          <h1 className="text-lg font-extrabold text-[#151522] mt-0.5">{session?.role} Session</h1>
          <p className="text-xs text-[#5F6070]">{session?.company || 'General Practice'} · {session?.interview_type} Round</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-[#FAFAFC] px-3.5 py-2 rounded-xl border border-[#E9E7EF] text-xs font-mono font-bold text-[#151522]">
            <Clock size={15} className="text-[#B625D6]" />
            <span>{timer}</span>
          </div>
          <Badge color="primary" size="md">
            Question {current + 1} / {questions.length}
          </Badge>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <ProgressBar value={current + 1} max={questions.length} color="primary" size="sm" />
        <div className="flex justify-between text-xs font-semibold text-[#8A8B98]">
          <span>Question {current + 1} of {questions.length}</span>
          <span>{answeredCount} Answered</span>
        </div>
      </div>

      {/* Main Question & Answer Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q?.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl p-7 border border-[#E9E7EF] shadow-xs space-y-6"
        >
          {/* Question Metadata */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold text-[#B625D6] bg-[#F4E8FF] px-2.5 py-1 rounded-lg">
                Q{q?.question_number || current + 1}
              </span>
              {q?.category && <Badge color="primary">{q.category}</Badge>}
              {q?.difficulty && <Badge color={difficultyColor[q.difficulty] || 'gray'}>{q.difficulty}</Badge>}
            </div>

            <button
              onClick={() => toggleBookmark(q?.id)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                bookmarks[q?.id]
                  ? 'bg-amber-50 border-amber-200 text-amber-600'
                  : 'bg-slate-50 border-[#E9E7EF] text-[#8A8B98] hover:text-[#151522]'
              }`}
            >
              {bookmarks[q?.id] ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </button>
          </div>

          {/* Question Title */}
          <p className="text-lg sm:text-xl font-bold text-[#151522] leading-relaxed">
            {q?.question_text}
          </p>

          {/* Answer Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5F6070]">
              <label className="font-bold flex items-center gap-1.5">
                <FileEdit size={14} className="text-[#B625D6]" /> Write Your Answer
              </label>
              <span className="flex items-center gap-1">
                {savingStatus === 'saving' && <span className="text-amber-600 font-semibold">Saving...</span>}
                {savingStatus === 'saved' && <span className="text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 size={12} /> Auto-saved</span>}
                <span className="text-[#8A8B98] ml-2 font-mono">{currentAnswerLength} chars</span>
              </span>
            </div>

            <textarea
              value={answers[q?.id] || ''}
              onChange={(e) => handleAnswerChange(q?.id, e.target.value)}
              placeholder="Structure your answer with clear points, technical details, assumptions, and practical examples..."
              rows={8}
              className="w-full bg-[#FAFAFC] border border-[#E9E7EF] rounded-2xl p-4 text-[#151522] placeholder-[#8A8B98] focus:outline-none focus:border-[#B625D6] focus:bg-white resize-none transition-all text-sm leading-relaxed"
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls: [Previous], [Bookmark], [Next], [Submit] */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
          >
            <ChevronLeft size={16} /> Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSkip}
            disabled={current === questions.length - 1}
          >
            <SkipForward size={16} /> Skip
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
            disabled={current === questions.length - 1}
          >
            Next <ChevronRight size={16} />
          </Button>
        </div>

        {!confirmSubmit ? (
          <Button onClick={() => setConfirmSubmit(true)} variant="primary" size="sm">
            <Send size={15} /> Submit Interview
          </Button>
        ) : (
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-amber-200 shadow-xs">
            <AlertCircle size={16} className="text-amber-500" />
            <span className="text-xs text-[#151522] font-semibold">Ready to submit all responses?</span>
            <Button size="xs" variant="primary" onClick={handleSubmit} loading={submitting}>Confirm</Button>
            <Button size="xs" variant="ghost" onClick={() => setConfirmSubmit(false)}>Cancel</Button>
          </div>
        )}
      </div>

      {/* Question Navigator Grid */}
      <div className="bg-white rounded-2xl p-5 border border-[#E9E7EF] shadow-xs">
        <p className="text-xs font-bold text-[#8A8B98] uppercase tracking-wider mb-3">Question Navigator</p>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrent(i)}
              className={`w-9 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                i === current
                  ? 'bg-[#B625D6] border-[#B625D6] text-white shadow-xs'
                  : answers[q.id]?.trim()
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : bookmarks[q.id]
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-white border-[#E9E7EF] text-[#5F6070] hover:border-[#D8D6E2]'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
