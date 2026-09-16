import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, MapPin, Link2, GitBranch, Lock, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { register: regPass, handleSubmit: handlePass, reset: resetPass, formState: { errors: passErrors } } = useForm();
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (user) reset(user);
  }, [user]);

  const onSaveProfile = async (data) => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', data);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async (data) => {
    if (data.newPassword !== data.confirmPassword)
      return toast.error('Passwords do not match');
    setChangingPass(true);
    try {
      await api.put('/auth/change-password', data);
      toast.success('Password changed!');
      resetPass();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-1">ACCOUNT</span>
        <h1 className="text-2xl font-extrabold text-[#151522] tracking-tight">Profile Settings</h1>
        <p className="text-[#5F6070] text-xs mt-0.5">Manage your account information and security</p>
      </div>

      {/* Avatar Card */}
      <Card className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-[#B625D6] flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-md shadow-purple-500/20">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-[#151522] text-base">{user?.name}</p>
          <p className="text-[#5F6070] text-xs">{user?.email}</p>
          <span className="text-[10px] font-bold text-[#B625D6] bg-[#F4E8FF] px-2 py-0.5 rounded-lg mt-1 inline-block capitalize">
            {user?.role} · {user?.user_level || 'Beginner'}
          </span>
        </div>
      </Card>

      {/* Profile Form */}
      <Card>
        <h2 className="font-bold text-[#151522] mb-5 flex items-center gap-2 text-base">
          <User size={16} className="text-[#B625D6]" /> Personal Information
        </h2>
        <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" icon={User} placeholder="John Doe" error={errors.name?.message}
              {...register('name', { required: 'Name is required' })} />
            <Input label="Email" icon={Mail} type="email" disabled
              {...register('email')} />
            <Input label="Phone" icon={Phone} placeholder="+1 234 567 8900"
              {...register('phone')} />
            <Input label="Location" icon={MapPin} placeholder="City, Country"
              {...register('location')} />
            <Input label="LinkedIn" icon={Link2} placeholder="linkedin.com/in/..."
              {...register('linkedin')} />
            <Input label="GitHub" icon={GitBranch} placeholder="github.com/..."
              {...register('github')} />
          </div>
          <div>
            <label className="text-xs font-bold text-[#151522] uppercase tracking-wider block mb-1.5">Bio</label>
            <textarea
              placeholder="Tell us about yourself..."
              rows={3}
              className="w-full bg-[#FAFAFC] border border-[#E9E7EF] rounded-xl px-4 py-3 text-[#151522] placeholder-[#8A8B98] focus:outline-none focus:border-[#B625D6] resize-none text-sm transition-all"
              {...register('bio')}
            />
          </div>
          <Button type="submit" loading={saving} variant="primary">
            <Save size={16} /> Save Changes
          </Button>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <h2 className="font-bold text-[#151522] mb-5 flex items-center gap-2 text-base">
          <Lock size={16} className="text-[#B625D6]" /> Change Password
        </h2>
        <form onSubmit={handlePass(onChangePassword)} className="space-y-4">
          <Input label="Current Password" icon={Lock} type="password" placeholder="Current password"
            error={passErrors.currentPassword?.message}
            {...regPass('currentPassword', { required: 'Required' })} />
          <Input label="New Password" icon={Lock} type="password" placeholder="New password (min 6 chars)"
            error={passErrors.newPassword?.message}
            {...regPass('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } })} />
          <Input label="Confirm Password" icon={Lock} type="password" placeholder="Confirm new password"
            error={passErrors.confirmPassword?.message}
            {...regPass('confirmPassword', { required: 'Required' })} />
          <Button type="submit" loading={changingPass} variant="outline">
            <Lock size={16} /> Update Password
          </Button>
        </form>
      </Card>
    </motion.div>
  );
}
