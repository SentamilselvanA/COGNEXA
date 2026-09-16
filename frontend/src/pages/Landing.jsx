import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain, Zap, Shield, BarChart3, Star, ChevronDown,
  CheckCircle, ArrowRight, Mic, FileText, Target, Sun, Moon,
  Sparkles, Code2, BookOpen, Bot, Trophy, TrendingUp, Check, Cpu
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import Button from '../components/ui/Button';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] } } };
const stagger = { visible: { transition: { staggerChildren: 0.09 } } };

const features = [
  { icon: Brain, title: 'AI Question Generation', desc: 'Groq LLaMA 3.3 70B generates role-specific questions tailored to your skills, target company, and level.', bg: 'bg-[#F4E8FF]', iconColor: 'text-[#B625D6]' },
  { icon: Target, title: 'Instant AI Evaluation', desc: 'Get detailed feedback with scores, key strengths, missing concepts, and improved answer suggestions.', bg: 'bg-[#FCE7F8]', iconColor: 'text-[#D946EF]' },
  { icon: FileText, title: 'Resume Parsing', desc: 'Upload your PDF resume. AI extracts core skills, project experience, and matches keywords for target roles.', bg: 'bg-[#ECFDF5]', iconColor: 'text-emerald-600' },
  { icon: BarChart3, title: 'Performance Analytics', desc: 'Radar charts, topic mastery trackers, weak area alerts, and personalized study recommendations.', bg: 'bg-[#EFF6FF]', iconColor: 'text-blue-600' },
  { icon: BookOpen, title: 'Adaptive Practice Hub', desc: 'Aptitude reasoning, DSA coding challenges, technical MCQs, and an AI interactive mentor.', bg: 'bg-[#FFFBEB]', iconColor: 'text-amber-600' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT authentication and server-side API calls keep your credentials and data completely safe.', bg: 'bg-slate-100', iconColor: 'text-slate-700' },
];

const steps = [
  { num: '01', title: 'Assess', desc: 'Complete a quick aptitude baseline to calibrate your starting level.', icon: Sparkles },
  { num: '02', title: 'Practice', desc: 'Select target company, role, difficulty, and key skills to evaluate.', icon: Mic },
  { num: '03', title: 'Improve', desc: 'Get AI scoring, strengths analysis, and sample ideal answers.', icon: TrendingUp },
  { num: '04', title: 'Interview', desc: 'Walk into interviews with confidence backed by data-driven preparation.', icon: Trophy },
];

const testimonials = [
  { name: 'Arjun Sharma', role: 'SDE-2 at Amazon', text: 'Cognexa was essential for my interview prep. The AI feedback pinpointed exactly where my system design answers lacked structure.', avatar: 'A' },
  { name: 'Priya Nair', role: 'Frontend Dev at Google', text: 'The resume parsing feature matched my skills against Google requirements and generated spot-on interview questions.', avatar: 'P' },
  { name: 'Rahul Mehta', role: 'Backend Dev at Flipkart', text: 'The mock interview practice gave me real confidence. I went from failing tech screens to landing 3 offers.', avatar: 'R' },
];

const faqs = [
  { q: 'How does the AI question generation work?', a: 'We use Groq LLaMA 3.3 70B to generate tailored interview questions based on your role, skills list, target company, and experience level in real time.' },
  { q: 'Is my data secure?', a: 'Yes. All Groq API calls pass securely through our backend server. Your credentials and documents are protected with JWT authentication.' },
  { q: 'Can I retake interviews?', a: 'Absolutely. You can review past performance in your History tab and launch fresh practice sessions whenever you want.' },
  { q: 'What interview types are supported?', a: 'Technical, HR, System Design, Aptitude, MCQ assessments, and DSA coding challenges.' },
];

const companyLogos = ['Amazon', 'Google', 'Meta', 'Microsoft', 'Apple', 'Uber', 'Flipkart', 'Stripe'];

export default function Landing() {
  const { theme, toggle } = useTheme();
  const [openFaq, setOpenFaq] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#151522] overflow-x-hidden">

      {/* ── Navbar ── */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md border-b border-[#E9E7EF] shadow-sm py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B625D6] flex items-center justify-center text-white shadow-sm">
              <Brain size={18} />
            </div>
            <div>
              <span className="font-extrabold text-lg text-[#151522] tracking-tight leading-none block">Cognexa</span>
              <span className="text-[10px] text-[#8A8B98] font-medium tracking-wide">AI Interview Prep</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#5F6070]">
            {[['Features', '#features'], ['How it Works', '#how-it-works'], ['Pricing', '#pricing'], ['FAQ', '#faq']].map(([label, href]) => (
              <a key={label} href={href} className="hover:text-[#B625D6] transition-colors">{label}</a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#5F6070] transition-all cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link to="/login" className="text-sm font-bold text-[#5F6070] hover:text-[#151522] transition-colors px-4 py-2 rounded-xl hover:bg-slate-100">
              Sign In
            </Link>
            <Link to="/register">
              <Button size="sm" variant="primary">Get Started <ArrowRight size={14} /></Button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ── Hero ── */}
      <section className="relative pt-36 lg:pt-44 pb-24 px-6 overflow-hidden">
        {/* Subtle background orbs */}
        <div className="hero-orb w-[500px] h-[500px] bg-[#B625D6] top-[-100px] right-[-100px]" />
        <div className="hero-orb w-[400px] h-[400px] bg-[#D946EF] bottom-[-80px] left-[-80px]" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">

            {/* Left */}
            <motion.div initial="hidden" animate="visible" variants={stagger} className="lg:col-span-7">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-[#F4E8FF] border border-purple-200/60 text-[#B625D6] text-xs font-bold px-3.5 py-1.5 rounded-full mb-6">
                <Sparkles size={13} /> THE AI PREPARATION PLATFORM
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-[#151522] leading-[1.08] tracking-tight mb-6">
                Prepare Smarter.<br />
                <span className="text-[#B625D6]">Interview Better.</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-lg text-[#5F6070] mb-10 max-w-xl leading-relaxed">
                AI-powered interview preparation built around your skills, goals, and progress. Practice with real-time feedback from Groq LLaMA 3.3 70B.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 mb-14">
                <Link to="/register">
                  <Button size="lg" variant="primary" className="w-full sm:w-auto px-8 py-4 text-base">
                    Start Preparing Free <ArrowRight size={18} />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto px-8 py-4 text-base">
                    Explore Platform
                  </Button>
                </Link>
              </motion.div>

              <motion.div variants={fadeUp} className="grid grid-cols-3 gap-8 pt-8 border-t border-[#E9E7EF]">
                {[['15,000+', 'Mock Interviews'], ['96.4%', 'Success Rate'], ['60+', 'Target Companies']].map(([val, label]) => (
                  <div key={label}>
                    <div className="text-2xl font-extrabold text-[#151522]">{val}</div>
                    <div className="text-xs text-[#8A8B98] font-medium mt-0.5">{label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right — 4-card visual grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-2 gap-4">
                {[
                  { stat: '15K+', label: 'Mock Sessions', icon: '🎤', bg: 'bg-[#F4E8FF]' },
                  { stat: '96%', label: 'Offer Rate', icon: '🎯', bg: 'bg-[#FCE7F8]' },
                  { stat: '60+', label: 'Company Tracks', icon: '🚀', bg: 'bg-[#ECFDF5]' },
                  { stat: '4.9★', label: 'Candidate Rating', icon: '⭐', bg: 'bg-[#EFF6FF]' },
                ].map((item, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -3, boxShadow: '0 12px 28px -4px rgba(21,21,34,0.1)' }}
                    transition={{ duration: 0.2 }}
                    className="bg-white p-6 rounded-2xl border border-[#E9E7EF] shadow-sm flex flex-col justify-between h-44"
                  >
                    <div className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center text-xl`}>
                      {item.icon}
                    </div>
                    <div>
                      <span className="text-xl font-extrabold text-[#151522] block">{item.stat}</span>
                      <span className="text-xs text-[#5F6070] font-medium mt-0.5 block">{item.label}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Company Logos ── */}
      <section className="py-10 border-y border-[#E9E7EF] bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#8A8B98] mb-7">PRACTICE FOR TOP ENGINEERING TEAMS</p>
          <div className="flex flex-wrap items-center justify-center gap-10 opacity-60">
            {companyLogos.map((c) => (
              <span key={c} className="text-base font-extrabold text-[#5F6070] hover:text-[#151522] transition-colors tracking-tight">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-6 bg-[#F8F8FB]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}
            className="text-center mb-16"
          >
            <motion.span variants={fadeUp} className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-2">EVERYTHING YOU NEED</motion.span>
            <motion.h2 variants={fadeUp} className="text-4xl font-extrabold text-[#151522] tracking-tight">
              Built for Serious Preparation
            </motion.h2>
            <motion.p variants={fadeUp} className="text-[#5F6070] text-base max-w-xl mx-auto mt-3 leading-relaxed">
              Comprehensive tools designed to improve technical accuracy, interview confidence, and CS fundamentals.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map(({ icon: Icon, title, desc, bg, iconColor }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                whileHover={{ y: -3, boxShadow: '0 12px 28px -4px rgba(21,21,34,0.08)' }}
                transition={{ duration: 0.2 }}
                className="bg-white p-7 rounded-2xl border border-[#E9E7EF] shadow-sm flex flex-col"
              >
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center mb-5`}>
                  <Icon size={22} className={iconColor} />
                </div>
                <h3 className="text-lg font-bold text-[#151522] mb-2">{title}</h3>
                <p className="text-sm text-[#5F6070] leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section id="how-it-works" className="py-24 px-6 bg-white border-t border-[#E9E7EF]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-2">SIMPLE PROCESS</span>
            <h2 className="text-4xl font-extrabold text-[#151522] tracking-tight">How Cognexa Works</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, title, desc, icon: Icon }, idx) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-[#FAFAFC] p-7 rounded-2xl border border-[#E9E7EF] relative"
              >
                <span className="text-4xl font-extrabold text-[#B625D6]/20 block mb-3">{num}</span>
                <div className="w-9 h-9 rounded-xl bg-[#F4E8FF] text-[#B625D6] flex items-center justify-center mb-4">
                  <Icon size={17} />
                </div>
                <h4 className="text-base font-bold text-[#151522] mb-2">{title}</h4>
                <p className="text-sm text-[#5F6070] leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 px-6 bg-[#F8F8FB]">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-2">PRICING</span>
          <h2 className="text-4xl font-extrabold text-[#151522] tracking-tight mb-12">Transparent Career Plans</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-left">
            <div className="bg-white p-9 rounded-3xl border border-[#E9E7EF] shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#151522]">Free Starter</h3>
                <p className="text-sm text-[#5F6070] mt-1">Essential preparation tools</p>
                <div className="text-5xl font-extrabold text-[#151522] my-7">$0</div>
                <ul className="space-y-3.5 text-sm text-[#5F6070]">
                  {['5 AI Mock Interviews', 'Basic Resume Parsing', 'Aptitude & MCQ Practice', 'Community Access'].map((i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <Check size={16} className="text-emerald-600 flex-shrink-0" /> {i}
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/register" className="mt-9">
                <Button variant="secondary" className="w-full">Start Free</Button>
              </Link>
            </div>

            <div className="bg-white p-9 rounded-3xl border-2 border-[#B625D6] shadow-md flex flex-col justify-between relative">
              <span className="absolute -top-3.5 right-7 bg-[#B625D6] text-white text-[11px] font-extrabold uppercase px-3.5 py-1 rounded-full">
                Popular
              </span>
              <div>
                <h3 className="text-xl font-bold text-[#151522]">Pro Pass</h3>
                <p className="text-sm text-[#5F6070] mt-1">Unlimited practice for serious candidates</p>
                <div className="text-5xl font-extrabold text-[#151522] my-7">$19 <span className="text-sm font-normal text-[#8A8B98]">/ mo</span></div>
                <ul className="space-y-3.5 text-sm text-[#5F6070]">
                  {['Unlimited AI Mock Sessions', 'Advanced System Design Evaluator', 'Competency Radar Charts', 'Priority Groq LLaMA 3.3 Access'].map((i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <Check size={16} className="text-[#B625D6] flex-shrink-0" /> {i}
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/register" className="mt-9">
                <Button variant="primary" className="w-full">Upgrade to Pro</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-24 px-6 bg-white border-t border-[#E9E7EF]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-2">SUCCESS STORIES</span>
            <h2 className="text-4xl font-extrabold text-[#151522] tracking-tight">Candidate Feedback</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map(({ name, role, text, avatar }) => (
              <motion.div
                key={name}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="bg-[#FAFAFC] p-7 rounded-2xl border border-[#E9E7EF] flex flex-col justify-between"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-[#5F6070] leading-relaxed italic flex-1">"{text}"</p>
                <div className="flex items-center gap-3 mt-6 pt-5 border-t border-[#E9E7EF]">
                  <div className="w-10 h-10 rounded-xl bg-[#B625D6] text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                    {avatar}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[#151522]">{name}</h5>
                    <p className="text-xs text-[#8A8B98]">{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-24 px-6 bg-[#F8F8FB]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-2">ANSWERS</span>
            <h2 className="text-4xl font-extrabold text-[#151522] tracking-tight">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map(({ q, a }, idx) => (
              <div key={q} className="bg-white rounded-2xl border border-[#E9E7EF] overflow-hidden shadow-sm">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full text-left p-6 font-bold text-sm text-[#151522] flex items-center justify-between cursor-pointer"
                >
                  <span>{q}</span>
                  <ChevronDown size={16} className={`text-[#8A8B98] transition-transform flex-shrink-0 ml-4 ${openFaq === idx ? 'rotate-180 text-[#B625D6]' : ''}`} />
                </button>
                {openFaq === idx && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="px-6 pb-6 text-sm text-[#5F6070] leading-relaxed border-t border-[#E9E7EF] pt-4"
                  >
                    {a}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 bg-white border-t border-[#E9E7EF]">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-4">GET STARTED TODAY</span>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-[#151522] tracking-tight mb-5">
              Ready to prepare smarter?
            </h2>
            <p className="text-[#5F6070] text-base mb-10 leading-relaxed">
              Join thousands of candidates who use Cognexa to land their dream roles.
            </p>
            <Link to="/register">
              <Button size="xl" variant="primary" className="px-12">
                Start Your Journey <ArrowRight size={20} />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12 px-6 border-t border-[#E9E7EF] bg-[#FAFAFC]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#B625D6] text-white flex items-center justify-center">
              <Brain size={14} />
            </div>
            <div>
              <span className="font-extrabold text-[#151522] text-sm">Cognexa</span>
              <span className="text-[11px] text-[#8A8B98] block">AI-powered interview preparation</span>
            </div>
          </div>
          <div className="flex items-center gap-6 text-xs text-[#8A8B98] font-medium">
            <Link to="/login" className="hover:text-[#B625D6] transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-[#B625D6] transition-colors">Get Started</Link>
          </div>
          <p className="text-xs text-[#8A8B98]">© {new Date().getFullYear()} Cognexa. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
