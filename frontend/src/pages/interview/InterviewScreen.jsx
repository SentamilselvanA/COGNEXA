import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, SkipForward, Bookmark,
  BookmarkCheck, Clock, Send, AlertCircle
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
  const saveTimeout = useRef({});
  const timer = useTimer(!!session);

  useEffect(() => {
    api.get(`/interview/sessions/${id}`)
      .then((res) => {
        setSession(res.data.session);
        setQuestions(res.data.questions);
        // Restore saved answers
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
    clearTimeout(saveTimeout.current[questionId]);
    saveTimeout.current[questionId] = setTimeout(() => {
      api.put(`/interview/questions/${questionId}/answer`, { answer }).catch(() => {});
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
      // Save all pending answers first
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

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-bold text-white">{session?.role}</h1>
          <p className="text-gray-400 text-sm">{session?.company || 'General'} · {session?.interview_type}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 glass px-3 py-1.5 rounded-xl text-sm">
            <Clock size={14} className="text-primary-400" />
            <span className="text-white font-mono">{timer}</span>
          </div>
          <span className="text-sm text-gray-400">{answeredCount}/{questions.length} answered</span>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-1">
        <ProgressBar value={current + 1} max={questions.length} />
        <div className="flex justify-between text-xs text-gray-500">
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Math.round(((current + 1) / questions.length) * 100)}% complete</span>
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q?.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="glass rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-500 font-mono">Q{q?.question_number}</span>
              {q?.category && <Badge color="primary">{q.category}</Badge>}
              {q?.difficulty && <Badge color={difficultyColor[q.difficulty] || 'gray'}>{q.difficulty}</Badge>}
            </div>
            <button
              onClick={() => toggleBookmark(q?.id)}
              className={`transition-colors flex-shrink-0 ${bookmarks[q?.id] ? 'text-yellow-400' : 'text-gray-500 hover:text-yellow-400'}`}
            >
              {bookmarks[q?.id] ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
            </button>
          </div>

          <p className="text-white text-lg leading-relaxed font-medium">{q?.question_text}</p>

          <div>
            <label className="text-sm text-gray-400 mb-2 block">Your Answer</label>
            <textarea
              value={answers[q?.id] || ''}
              onChange={(e) => handleAnswerChange(q?.id, e.target.value)}
              placeholder="Type your answer here... Be detailed and structured."
              rows={8}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none transition-all text-sm leading-relaxed"
            />
            <p className="text-xs text-gray-600 mt-1">Auto-saved as you type</p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
          >
            <ChevronLeft size={16} /> Prev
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
          <Button onClick={() => setConfirmSubmit(true)} variant="outline">
            <Send size={16} /> Submit Interview
          </Button>
        ) : (
          <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl border border-yellow-500/30">
            <AlertCircle size={16} className="text-yellow-400" />
            <span className="text-sm text-gray-300">Submit now?</span>
            <Button size="sm" onClick={handleSubmit} loading={submitting}>Yes, Submit</Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmSubmit(false)}>Cancel</Button>
          </div>
        )}
      </div>

      {/* Question Navigator */}
      <div className="glass rounded-2xl p-4">
        <p className="text-xs text-gray-500 mb-3">Question Navigator</p>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrent(i)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-all border ${
                i === current
                  ? 'bg-primary-500 border-primary-500 text-white'
                  : answers[q.id]?.trim()
                  ? 'bg-green-500/20 border-green-500/30 text-green-300'
                  : bookmarks[q.id]
                  ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-300'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="flex gap-4 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary-500 inline-block" /> Current</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-500/40 inline-block" /> Answered</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-yellow-500/40 inline-block" /> Bookmarked</span>
        </div>
      </div>
    </div>
  );
}
