import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Brain, Zap, Shield, BarChart3, Star, ChevronDown,
  CheckCircle, ArrowRight, Mic, FileText, Target, Sun, Moon,
  Sparkles, Code2, BookOpen, Bot, Trophy, TrendingUp
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const fadeUp = { hidden: { opacity: 0, y: 32 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.4,0,0.2,1] } } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

const features = [
  { icon: Brain, title: 'AI Question Generation', desc: 'Groq LLaMA 3.3 70B generates role-specific questions tailored to your skills, company, and difficulty.', color: 'from-violet-500/20 to-purple-500/10', border: 'border-violet-500/20', icon_color: 'text-violet-400' },
  { icon: Target, title: 'Smart AI Evaluation', desc: 'Get instant feedback with scores, strengths, weaknesses, missing concepts, and improved answers.', color: 'from-cyan-500/20 to-blue-500/10', border: 'border-cyan-500/20', icon_color: 'text-cyan-400' },
  { icon: FileText, title: 'Resume Intelligence', desc: 'Upload your PDF resume. AI extracts skills, experience, and education to personalize your prep.', color: 'from-emerald-500/20 to-teal-500/10', border: 'border-emerald-500/20', icon_color: 'text-emerald-400' },
  { icon: BarChart3, title: 'Deep Analytics', desc: 'Radar charts, topic scores, weak area detection, and AI-powered study recommendations.', color: 'from-amber-500/20 to-orange-500/10', border: 'border-amber-500/20', icon_color: 'text-amber-400' },
  { icon: BookOpen, title: 'Adaptive Learning', desc: 'Daily practice plans auto-generated based on your level, weak topics, and target company.', color: 'from-pink-500/20 to-rose-500/10', border: 'border-pink-500/20', icon_color: 'text-pink-400' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT auth, encrypted data. Your Groq API key never touches the browser.', color: 'from-slate-500/20 to-gray-500/10', border: 'border-slate-500/20', icon_color: 'text-slate-400' },
];

const testimonials = [
  { name: 'Arjun Sharma', role: 'SDE at Amazon', text: 'Cognexa helped me crack my Amazon interview. The AI feedback was incredibly detailed and spot-on.', rating: 5, avatar: 'A' },
  { name: 'Priya Nair', role: 'Frontend Dev at Google', text: 'The resume parsing and personalized questions made my prep so much more efficient. Highly recommend.', rating: 5, avatar: 'P' },
  { name: 'Rahul Mehta', role: 'Backend Dev at Flipkart', text: 'Best interview prep platform I have used. Analytics helped me identify weak areas in days.', rating: 5, avatar: 'R' },
];

const faqs = [
  { q: 'How does AI question generation work?', a: 'We send your role, skills, and preferences to the Groq LLaMA 3.3 70B model which generates tailored interview questions in real-time. No pre-stored questions.' },
  { q: 'Is my data secure?', a: 'Yes. All Groq API calls go through our backend server. Your API key is never exposed to the browser. Data is encrypted and stored securely.' },
  { q: 'Can I retake interviews?', a: 'Absolutely. You can retake any previous interview session from your history page with fresh AI-generated questions.' },
  { q: 'What interview types are supported?', a: 'Technical, HR, and Mixed interviews across any company, role, experience level, and difficulty.' },
  { q: 'How is my answer evaluated?', a: 'Each answer is sent to Groq which returns a score out of 10, strengths, weaknesses, missing concepts, and a model improved answer.' },
];

const pricingFeatures = [
  { feature: 'AI Question Generation', free: true, pro: true },
  { feature: 'AI Answer Evaluation', free: true, pro: true },
  { feature: 'Resume Parsing', free: true, pro: true },
  { feature: 'Performance Analytics', free: true, pro: true },
  { feature: 'Aptitude + MCQ Practice', free: true, pro: true },
  { feature: 'Coding Recommendations', free: true, pro: true },
  { feature: 'Interview History', free: '5 sessions', pro: 'Unlimited' },
  { feature: 'Admin Panel', free: false, pro: true },
  { feature: 'Priority Support', free: false, pro: true },
];

const steps = [
  { num: '01', title: 'Create Account', desc: 'Sign up and complete the initial aptitude assessment to get your personalized level.', icon: Sparkles },
  { num: '02', title: 'Setup Interview', desc: 'Choose your target company, role, skills, and difficulty. AI generates questions instantly.', icon: Mic },
  { num: '03', title: 'Practice & Learn', desc: 'Answer questions, get AI feedback, track progress, and improve with daily practice plans.', icon: TrendingUp },
  { num: '04', title: 'Land the Job', desc: 'Walk into interviews with confidence backed by data-driven preparation.', icon: Trophy },
];

export default function Landing() {
  const { theme, toggle } = useTheme();
  const [openFaq, setOpenFaq] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#0F172A] text-white overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-60 -right-60 w-[600px] h-[600px] bg-violet-600/12 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -left-60 w-[500px] h-[500px] bg-cyan-500/8 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-600/8 rounded-full blur-[100px]" />
        <div className="absolute inset-0 grid-pattern opacity-40" />
      </div>

      {/* Navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'glass-dark' : ''}`}
        style={scrolled ? { borderBottom: '1px solid rgba(148,163,184,0.08)' } : {}}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Brain size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl gradient-text tracking-tight">Cognexa</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            {['Features', 'How it Works', 'Pricing', 'FAQ'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="hover:text-white transition-colors">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="w-9 h-9 rounded-xl bg-slate-800/60 hover:bg-slate-700/60 flex items-center justify-center text-slate-400 hover:text-white transition-all border border-slate-700/40">
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <Link to="/login" className="text-sm text-slate-300 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-slate-800/60">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary text-sm text-white px-5 py-2.5 rounded-xl font-semibold">
              Get Started Free
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center max-w-5xl mx-auto">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 px-4 py-2 rounded-full text-sm text-violet-300 mb-8 backdrop-blur-sm">
            <Zap size={13} className="text-amber-400" />
            <span>Powered by Groq LLaMA 3.3 70B</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-emerald-400 text-xs">Live</span>
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-extrabold mb-6 leading-[1.08] tracking-tight">
            Ace Every Interview<br />
            with <span className="gradient-text">AI Precision</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Cognexa generates personalized interview questions, evaluates your answers with AI, and gives you actionable feedback to land your dream job.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/register" className="btn-primary inline-flex items-center gap-2.5 text-white px-8 py-4 rounded-2xl font-semibold text-base">
              Start Practicing Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2.5 bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/60 hover:border-slate-600 text-white px-8 py-4 rounded-2xl font-semibold text-base transition-all">
              Sign In
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeUp} className="grid grid-cols-3 gap-6 max-w-md mx-auto">
            {[['10K+', 'Interviews Done'], ['95%', 'Success Rate'], ['50+', 'Companies']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-extrabold gradient-text">{val}</div>
                <div className="text-xs text-slate-500 mt-1 font-medium">{label}</div>
              </div>
            ))}
          </motion.div>

          {/* Floating Cards */}
          <motion.div variants={fadeUp} className="mt-20 relative max-w-4xl mx-auto">
            <div className="glass rounded-3xl p-1 card-shadow overflow-hidden" style={{ border: '1px solid rgba(148,163,184,0.08)' }}>
              <div className="bg-slate-900/60 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                  <span className="text-xs text-slate-500 ml-2 font-mono">cognexa.ai/interview</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: 'AI Score', value: '8.4/10', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
                    { label: 'Questions', value: '10/10', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                    { label: 'Readiness', value: '87%', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
                  ].map(({ label, value, color, bg, border }) => (
                    <div key={label} className={`${bg} border ${border} rounded-2xl p-4 text-center`}>
                      <p className="text-xs text-slate-400 mb-1">{label}</p>
                      <p className={`text-2xl font-bold ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 bg-slate-800/60 rounded-xl p-4 border border-slate-700/40">
                  <p className="text-xs text-slate-500 mb-1">AI Feedback</p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    <span className="text-violet-400 font-medium">Strengths:</span> Clear explanation of system design concepts, good use of examples.
                    <span className="text-amber-400 font-medium ml-2">Improve:</span> Add more detail on scalability trade-offs.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-28 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-20">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-full text-xs text-cyan-400 mb-4">
              <Sparkles size={11} /> Everything you need
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              Built for <span className="gradient-text">Serious Prep</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-400 text-lg max-w-2xl mx-auto">
              A complete AI-powered platform with adaptive learning, real-time evaluation, and personalized recommendations.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, color, border, icon_color }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className={`glass rounded-2xl p-6 card-shadow border ${border} cursor-default group`}
              >
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon size={20} className={icon_color} />
                </div>
                <h3 className="font-bold text-white mb-2 text-base">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-20">
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              How It <span className="gradient-text">Works</span>
            </motion.h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, title, desc, icon: Icon }, i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="relative"
              >
                <div className="glass rounded-2xl p-6 card-shadow h-full" style={{ border: '1px solid rgba(148,163,184,0.08)' }}>
                  <div className="text-5xl font-black text-slate-800 mb-3 font-mono">{num}</div>
                  <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center mb-4">
                    <Icon size={18} className="text-violet-400" />
                  </div>
                  <h3 className="font-bold text-white mb-2">{title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gradient-to-r from-violet-500/40 to-transparent" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-20">
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              Loved by <span className="gradient-text">Developers</span>
            </motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl p-6 card-shadow"
                style={{ border: '1px solid rgba(148,163,184,0.08)' }}
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-slate-500 text-xs">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-28 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              Simple <span className="gradient-text">Pricing</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-400">All features available. Bring your own Groq API key.</motion.p>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="glass rounded-3xl overflow-hidden card-shadow" style={{ border: '1px solid rgba(148,163,184,0.08)' }}>
            <div className="grid grid-cols-3 bg-slate-800/40 px-6 py-4 text-sm font-semibold">
              <span className="text-slate-400">Feature</span>
              <span className="text-center text-slate-400">Free</span>
              <span className="text-center text-violet-300">Pro</span>
            </div>
            {pricingFeatures.map(({ feature, free, pro }, i) => (
              <div key={feature} className={`grid grid-cols-3 px-6 py-3.5 text-sm border-t ${i % 2 === 0 ? 'bg-slate-800/20' : ''}`} style={{ borderColor: 'rgba(148,163,184,0.06)' }}>
                <span className="text-slate-300 font-medium">{feature}</span>
                <span className="text-center">
                  {free === true ? <CheckCircle size={15} className="text-emerald-400 mx-auto" /> :
                   free === false ? <span className="text-slate-700">—</span> :
                   <span className="text-slate-400 text-xs">{free}</span>}
                </span>
                <span className="text-center">
                  {pro === true ? <CheckCircle size={15} className="text-violet-400 mx-auto" /> :
                   pro === false ? <span className="text-slate-700">—</span> :
                   <span className="text-violet-300 text-xs font-medium">{pro}</span>}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-28 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
              Frequently Asked <span className="gradient-text">Questions</span>
            </motion.h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl overflow-hidden card-shadow"
                style={{ border: '1px solid rgba(148,163,184,0.08)' }}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left group"
                >
                  <span className="font-semibold text-white text-sm group-hover:text-violet-300 transition-colors">{faq.q}</span>
                  <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={16} className="text-slate-500 flex-shrink-0" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-slate-400 text-sm leading-relaxed border-t border-slate-800/60 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="max-w-3xl mx-auto text-center relative"
        >
          <div className="glass rounded-3xl p-14 card-shadow relative overflow-hidden" style={{ border: '1px solid rgba(124,58,237,0.2)' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/8 to-cyan-500/5 rounded-3xl" />
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-violet-500/30 float">
                <Brain size={30} className="text-white" />
              </div>
              <h2 className="text-4xl font-extrabold mb-4 tracking-tight">
                Ready to <span className="gradient-text">Ace Your Interview?</span>
              </h2>
              <p className="text-slate-400 mb-8 text-lg">Join thousands of developers who use Cognexa to land their dream jobs.</p>
              <Link to="/register" className="btn-primary inline-flex items-center gap-2.5 text-white px-10 py-4 rounded-2xl font-bold text-base">
                Start for Free <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 text-center" style={{ borderTop: '1px solid rgba(148,163,184,0.06)' }}>
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Brain size={14} className="text-white" />
          </div>
          <span className="font-bold gradient-text tracking-tight">Cognexa</span>
        </div>
        <p className="text-slate-600 text-sm">© {new Date().getFullYear()} Cognexa. AI-Powered Interview Preparation Platform.</p>
      </footer>
    </div>
  );
}

// Need AnimatePresence for FAQ
import { AnimatePresence } from 'framer-motion';
