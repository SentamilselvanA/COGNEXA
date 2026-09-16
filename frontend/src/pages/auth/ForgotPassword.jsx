import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Mail, ArrowLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = () => {
    toast.success('If that email exists, a reset link has been sent.');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center px-6">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#B625D6]/5 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md relative z-10"
      >
        <Link to="/" className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-[#B625D6] flex items-center justify-center text-white">
            <Brain size={18} />
          </div>
          <span className="font-extrabold text-lg text-[#151522]">Cognexa</span>
        </Link>

        <div className="bg-white rounded-3xl p-8 border border-[#E9E7EF] shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B625D6] to-[#D946EF]" />

          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-[#151522] tracking-tight">Reset Password</h1>
            <p className="text-[#5F6070] text-sm mt-1.5">Enter your email to receive a reset link</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              icon={Mail}
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email', { required: 'Email is required' })}
            />
            <Button type="submit" variant="primary" size="lg" className="w-full">
              Send Reset Link
            </Button>
          </form>

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-sm text-[#5F6070] hover:text-[#151522] mt-6 transition-colors font-semibold"
          >
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
