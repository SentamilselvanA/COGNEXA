import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, Code2, Cpu, Bot, Mic, Play,
  Trophy, Zap, Target, Building2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import ProgressBar, { RingProgress } from '../../components/ui/ProgressBar';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

const stagger = { visible: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } } };

const PLAN_TASKS = [
  { id: 1, title: 'Arrays & Hashing Problems', time: '30 min', link: '/learn/coding', icon: Code2, bg: 'bg-[#ECFDF5]', color: 'text-emerald-600' },
  { id: 2, title: 'Quantitative Aptitude', time: '20 min', link: '/learn/aptitude', icon: BookOpen, bg: 'bg-[#EFF6FF]', color: 'text-blue-600' },
  { id: 3, title: 'Technical CS MCQs', time: '15 min', link: '/learn/mcq', icon: Cpu, bg: 'bg-[#FCE7F8]', color: 'text-[#D946EF]' },
  { id: 4, title: 'AI Mock Interview', time: '20 min', link: '/interview/setup', icon: Mic, bg: 'bg-[#F4E8FF]', color: 'text-[#B625D6]' },
];

export default function LearningDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/learn'), api.get('/learn/companies')])
      .then(([d, c]) => { setData(d.data); setCompanies(c.data); })
      .catch(() => toast.error('Failed to load learning hub'))
      .finally(() => setLoading(false));
  }, []);

  const setTargetCompany = async (company) => {
    try {
      await api.put('/learn/preferences', { company, preferredLanguage: data?.user?.preferred_language || 'JavaScript' });
      setData((prev) => ({ ...prev, user: { ...prev.user, target_company: company } }));
      toast.success(`Target set to ${company}`);
    } catch { toast.error('Failed to update'); }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  const { user: userData } = data;
  const level = userData?.user_level || 'Beginner';
  const xp = userData?.xp_points || 0;
  const readiness = userData?.readiness || userData?.interview_readiness || 0;

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">

      {/* ── Header ── */}
      <motion.div variants={fadeUp}>
        <div className="relative bg-white rounded-3xl p-8 lg:p-10 border border-[#E9E7EF] shadow-sm overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#B625D6]/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="relative z-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-2">PERSONALIZED SKILL PATH</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#151522] tracking-tight mb-2">
              Your Learning Journey
            </h1>
            <p className="text-base text-[#5F6070] max-w-xl leading-relaxed mb-8">
              Build the skills you need for your target role with daily adaptive practice plans.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Current Level', value: level, icon: Trophy, color: 'text-amber-600', bg: 'bg-[#FFFBEB]' },
                { label: 'Total XP', value: `${xp.toLocaleString()} XP`, icon: Zap, color: 'text-[#B625D6]', bg: 'bg-[#F4E8FF]' },
                { label: 'AI Readiness', value: `${readiness}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-[#ECFDF5]' },
                { label: 'Target Company', value: userData?.target_company || 'Amazon', icon: Building2, color: 'text-blue-600', bg: 'bg-[#EFF6FF]' },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="bg-[#FAFAFC] p-4 rounded-2xl border border-[#E9E7EF]">
                  <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center mb-2`}>
                    <Icon size={15} className={color} />
                  </div>
                  <span className="text-[10px] font-bold text-[#8A8B98] uppercase block">{label}</span>
                  <p className="text-base font-extrabold text-[#151522] mt-0.5 truncate">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Readiness Ring ── */}
      <motion.div variants={fadeUp}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="flex flex-col items-center text-center py-8">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#B625D6] mb-3">AI READINESS</span>
            <RingProgress value={readiness} max={100} size={120} strokeWidth={9} color="#B625D6" trackColor="#F4E8FF">
              <span className="text-2xl font-black text-[#151522]">{readiness}%</span>
            </RingProgress>
            <p className="text-sm font-bold text-[#151522] mt-4">
              {readiness >= 70 ? "You're making strong progress." : readiness >= 40 ? "Keep practicing daily." : "Just getting started!"}
            </p>
            <div className="w-full mt-5 space-y-2.5">
              {[
                { label: 'Aptitude', value: 82 },
                { label: 'Coding', value: 76 },
                { label: 'MCQ', value: 80 },
                { label: 'Interview', value: 74 },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#5F6070] font-medium">{item.label}</span>
                    <span className="text-[#151522] font-bold">{item.value}%</span>
                  </div>
                  <ProgressBar value={item.value} size="xs" color="primary" />
                </div>
              ))}
            </div>
          </Card>

          {/* Today's Plan */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#151522]">Today's Learning Plan</h2>
              <p className="text-sm text-[#5F6070] mt-0.5">Recommended sequence based on your target role</p>
            </div>
            <div className="space-y-3">
              {PLAN_TASKS.map(({ id, title, time, link, icon: Icon, bg, color }) => (
                <motion.div
                  key={id}
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.15 }}
                  className="bg-white rounded-2xl p-5 border border-[#E9E7EF] shadow-sm flex items-center justify-between gap-4 hover:border-[#D8D6E2] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-7 h-7 rounded-full bg-[#F4E8FF] text-[#B625D6] font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {id}
                    </div>
                    <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon size={18} className={color} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#151522]">{title}</h4>
                      <p className="text-xs text-[#8A8B98] mt-0.5">{time}</p>
                    </div>
                  </div>
                  <Link to={link}>
                    <Button size="sm" variant="primary">
                      <Play size={12} fill="currentColor" /> Start
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Target Company ── */}
      <motion.div variants={fadeUp}>
        <Card>
          <h2 className="font-bold text-[#151522] text-base mb-1">Target Company Tracks</h2>
          <p className="text-xs text-[#5F6070] mb-4">Select a company to customize your mock question evaluation</p>
          <div className="flex flex-wrap gap-2">
            {['Amazon', 'Google', 'Meta', 'Microsoft', 'Apple', 'Uber', 'Stripe', 'Flipkart'].map((comp) => (
              <button
                key={comp}
                onClick={() => setTargetCompany(comp)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  userData?.target_company === comp
                    ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6]'
                    : 'bg-white border-[#E9E7EF] text-[#5F6070] hover:border-[#D8D6E2] hover:text-[#151522]'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>
        </Card>
      </motion.div>

    </motion.div>
  );
}
