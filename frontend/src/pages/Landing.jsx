import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain, Zap, Shield, BarChart3, Star, ChevronDown,
  CheckCircle, ArrowRight, Mic, FileText, Target, Sun, Moon
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const features = [
  { icon: Brain, title: 'AI-Powered Questions', desc: 'Groq LLaMA generates role-specific questions tailored to your skills and experience.' },
  { icon: Target, title: 'Smart Evaluation', desc: 'Get instant AI feedback with scores, strengths, weaknesses, and improved answers.' },
  { icon: FileText, title: 'Resume Analysis', desc: 'Upload your resume and let AI extract skills to personalize your interview prep.' },
  { icon: BarChart3, title: 'Performance Analytics', desc: 'Track progress with detailed charts, topic scores, and AI recommendations.' },
  { icon: Mic, title: 'Multiple Interview Types', desc: 'Practice Technical, HR, or Mixed interviews across any company and role.' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT authentication, encrypted data, and your API key never exposed to the frontend.' },
];

const testimonials = [
  { name: 'Arjun Sharma', role: 'SDE at Amazon', text: 'Cognexa helped me crack my Amazon interview. The AI feedback was incredibly detailed and accurate.', rating: 5 },
  { name: 'Priya Nair', role: 'Frontend Dev at Google', text: 'The resume parsing and personalized questions made my prep so much more efficient.', rating: 5 },
  { name: 'Rahul Mehta', role: 'Backend Dev at Flipkart', text: 'Best interview prep platform I have used. The performance analytics helped me identify weak areas fast.', rating: 5 },
];

const faqs = [
  { q: 'How does AI question generation work?', a: 'We send your role, skills, and preferences to the Groq LLaMA model which generates tailored interview questions in real-time.' },
  { q: 'Is my data secure?', a: 'Yes. All API calls go through our backend. Your Groq API key is never exposed to the browser.' },
  { q: 'Can I retake interviews?', a: 'Absolutely. You can retake any previous interview session from your history page.' },
  { q: 'What interview types are supported?', a: 'Technical, HR, and Mixed interviews across any company, role, and difficulty level.' },
  { q: 'How is my answer evaluated?', a: 'Each answer is sent to the Groq API which returns a score out of 10, strengths, weaknesses, missing concepts, and an improved answer.' },
];

const pricingFeatures = [
  { feature: 'AI Question Generation', free: true, pro: true },
  { feature: 'AI Answer Evaluation', free: true, pro: true },
  { feature: 'Resume Parsing', free: true, pro: true },
  { feature: 'Performance Analytics', free: true, pro: true },
  { feature: 'Interview History', free: '5 sessions', pro: 'Unlimited' },
  { feature: 'Admin Panel', free: false, pro: true },
  { feature: 'Priority Support', free: false, pro: true },
];

export default function Landing() {
  const { theme, toggle } = useTheme();
  const [openFaq, setOpenFaq] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="min-h-screen gradient-bg text-white overflow-x-hidden">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-accent-600/15 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute bottom-0 right-1/3 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-dark border-b border-white/10' : ''}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center">
              <Brain size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl gradient-text">Cognexa</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggle} className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/login" className="text-sm text-gray-300 hover:text-white transition-colors px-4 py-2">
              Login
            </Link>
            <Link
              to="/register"
              className="text-sm bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white px-5 py-2 rounded-xl font-medium transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="text-center max-w-4xl mx-auto"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-primary-300 mb-6">
            <Zap size={14} className="text-yellow-400" />
            Powered by Groq LLaMA 3.3 70B
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Ace Every Interview with{' '}
            <span className="gradient-text">AI Precision</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Cognexa generates personalized interview questions, evaluates your answers with AI, and gives you actionable feedback to land your dream job.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg shadow-primary-500/25"
            >
              Start Practicing Free <ArrowRight size={20} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 glass hover:bg-white/15 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all"
            >
              Sign In
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[['10K+', 'Interviews'], ['95%', 'Success Rate'], ['50+', 'Companies']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-bold gradient-text">{val}</div>
                <div className="text-sm text-gray-500 mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-4xl font-bold mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-400 text-lg max-w-2xl mx-auto">
              A complete AI-powered platform built for serious interview preparation.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map(({ icon: Icon, title, desc }) => (
              <motion.div
                key={title}
                variants={fadeUp}
                whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(99,102,241,0.15)' }}
                className="glass rounded-2xl p-6 cursor-default"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-600/20 border border-primary-500/30 flex items-center justify-center mb-4">
                  <Icon size={22} className="text-primary-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-4xl font-bold mb-4">
              Loved by <span className="gradient-text">Developers</span>
            </motion.h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp} className="glass rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-white text-sm">{t.name}</p>
                  <p className="text-gray-500 text-xs">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing Feature Comparison */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-4xl font-bold mb-4">
              Simple, <span className="gradient-text">Transparent</span> Pricing
            </motion.h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="glass rounded-2xl overflow-hidden"
          >
            <div className="grid grid-cols-3 bg-white/5 px-6 py-4 text-sm font-semibold text-gray-300">
              <span>Feature</span>
              <span className="text-center">Free</span>
              <span className="text-center text-primary-300">Pro</span>
            </div>
            {pricingFeatures.map(({ feature, free, pro }, i) => (
              <div key={feature} className={`grid grid-cols-3 px-6 py-4 text-sm ${i % 2 === 0 ? 'bg-white/2' : ''}`}>
                <span className="text-gray-300">{feature}</span>
                <span className="text-center">
                  {free === true ? <CheckCircle size={16} className="text-green-400 mx-auto" /> :
                   free === false ? <span className="text-gray-600">—</span> :
                   <span className="text-gray-400">{free}</span>}
                </span>
                <span className="text-center">
                  {pro === true ? <CheckCircle size={16} className="text-primary-400 mx-auto" /> :
                   pro === false ? <span className="text-gray-600">—</span> :
                   <span className="text-primary-300">{pro}</span>}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-4xl font-bold mb-4">
              Frequently Asked <span className="gradient-text">Questions</span>
            </motion.h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left"
                >
                  <span className="font-medium text-white">{faq.q}</span>
                  <ChevronDown
                    size={18}
                    className={`text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4 text-gray-400 text-sm leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="max-w-3xl mx-auto text-center glass rounded-3xl p-12"
        >
          <h2 className="text-4xl font-bold mb-4">
            Ready to <span className="gradient-text">Ace Your Interview?</span>
          </h2>
          <p className="text-gray-400 mb-8">Join thousands of developers who use Cognexa to land their dream jobs.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white px-10 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg shadow-primary-500/25"
          >
            Start for Free <ArrowRight size={20} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Brain size={16} className="text-primary-400" />
          <span className="font-semibold text-white">Cognexa</span>
        </div>
        <p>© {new Date().getFullYear()} Cognexa. AI-Powered Interview Preparation Platform.</p>
      </footer>
    </div>
  );
}
