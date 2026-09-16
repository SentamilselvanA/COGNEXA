import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Brain, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', data);
      login(res.data.token, res.data.user);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] flex">
      {/* Left decorative panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#B625D6] to-[#8B5CF6] items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10 text-white text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-6">
            <Brain size={32} className="text-white" />
          </div>
          <h2 className="text-3xl font-extrabold mb-3 tracking-tight">Cognexa</h2>
          <p className="text-white/80 text-base leading-relaxed">
            AI-powered interview preparation. Practice smarter, improve faster, and land your dream role.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[['15K+', 'Sessions'], ['96%', 'Success'], ['60+', 'Companies']].map(([v, l]) => (
              <div key={l} className="bg-white/15 rounded-xl p-3">
                <div className="text-xl font-extrabold">{v}</div>
                <div className="text-xs text-white/70 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-[#B625D6] flex items-center justify-center text-white">
              <Brain size={18} />
            </div>
            <span className="font-extrabold text-lg text-[#151522]">Cognexa</span>
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-[#151522] tracking-tight">Welcome back</h1>
            <p className="text-[#5F6070] text-sm mt-1.5">Sign in to resume your AI mock practice</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              icon={Mail}
              type="email"
              placeholder="name@domain.com"
              error={errors.email?.message}
              {...register('email', { required: 'Email address is required' })}
            />

            <Input
              label="Password"
              icon={Lock}
              type={showPass ? 'text' : 'password'}
              placeholder="Enter your password"
              error={errors.password?.message}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="text-[#8A8B98] hover:text-[#151522] transition-colors cursor-pointer"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              {...register('password', { required: 'Password is required' })}
            />

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-[#B625D6] hover:text-[#9d1eb8] transition-colors font-semibold">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={loading} variant="primary" size="lg" className="w-full">
              Sign In <ArrowRight size={16} />
            </Button>
          </form>

          <div className="mt-7 pt-6 border-t border-[#E9E7EF] text-center">
            <p className="text-sm text-[#5F6070]">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#B625D6] hover:text-[#9d1eb8] font-bold transition-colors">
                Create free account
              </Link>
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#8A8B98] font-medium">
            <Sparkles size={12} className="text-[#B625D6]" />
            <span>Powered by Groq LLaMA 3.3 70B</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
