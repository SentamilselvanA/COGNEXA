import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { Mic, Building2, Code, Layers, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';

const SKILLS_OPTIONS = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'C++', 'Go', 'Ruby', 'GraphQL', 'System Design'];

const PRESET_ROLES = [
  { title: 'Frontend Engineer', skills: ['React', 'TypeScript', 'JavaScript'], icon: '🎨' },
  { title: 'Backend Developer', skills: ['Node.js', 'Python', 'SQL', 'System Design'], icon: '⚙️' },
  { title: 'Fullstack Architect', skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'], icon: '🚀' },
  { title: 'Data & AI Engineer', skills: ['Python', 'SQL', 'AWS'], icon: '📊' },
];

const SelectGroup = ({ label, options, value, onChange, multi = false }) => (
  <div>
    {label && <label className="text-xs font-bold text-[#151522] uppercase tracking-wider block mb-2">{label}</label>}
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const selected = multi ? value?.includes(opt) : value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => {
              if (multi) {
                const current = value || [];
                onChange(selected ? current.filter((v) => v !== opt) : [...current, opt]);
              } else {
                onChange(opt);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              selected
                ? 'bg-[#F4E8FF] border-[#B625D6] text-[#B625D6] shadow-xs'
                : 'bg-white border-[#E9E7EF] text-[#5F6070] hover:border-[#D8D6E2] hover:text-[#151522]'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  </div>
);

export default function InterviewSetup() {
  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm({
    defaultValues: {
      difficulty: 'Medium',
      experienceLevel: 'Mid-Level',
      interviewType: 'Technical',
      numQuestions: 10,
      skills: [],
    },
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePresetSelect = (preset) => {
    setValue('role', preset.title);
    setValue('skills', preset.skills);
  };

  const onSubmit = async (data) => {
    if (!data.skills?.length) return toast.error('Please select at least one skill tag');
    setLoading(true);
    try {
      const res = await api.post('/interview/sessions', data);
      toast.success('Interview session generated!');
      navigate(`/interview/${res.data.session.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate interview');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
      
      {/* Spec #15 Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6] block mb-1">PRACTICE CONFIGURATION</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151522] tracking-tight">Create Your AI Interview</h1>
          <p className="text-[#5F6070] text-xs mt-1">Choose how you want to practice. Groq LLaMA 3.3 70B generates questions tailored to your level.</p>
        </div>
        <Badge color="primary" size="md">Step 1 of 2</Badge>
      </div>

      {/* Preset Role Quick Select Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PRESET_ROLES.map((preset) => (
          <button
            key={preset.title}
            type="button"
            onClick={() => handlePresetSelect(preset)}
            className="p-4 rounded-2xl bg-white border border-[#E9E7EF] hover:border-[#B625D6] text-left transition-all cursor-pointer hover:shadow-xs group"
          >
            <span className="text-xl mb-1 block">{preset.icon}</span>
            <p className="text-xs font-bold text-[#151522] group-hover:text-[#B625D6] transition-colors">{preset.title}</p>
            <p className="text-[10px] text-[#8A8B98] mt-0.5">{preset.skills.join(', ')}</p>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Company & Role */}
        <Card topGradient>
          <h2 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
            <Building2 size={18} className="text-[#B625D6]" /> Target Role & Company
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Company Name (Optional)"
              placeholder="e.g. Amazon, Google, Meta"
              {...register('company')}
            />
            <Input
              label="Job Role *"
              placeholder="e.g. Senior Backend Developer"
              error={errors.role?.message}
              {...register('role', { required: 'Target role is required' })}
            />
          </div>
        </Card>

        {/* Skills Tag Selector */}
        <Card>
          <h2 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
            <Code size={18} className="text-[#B625D6]" /> Core Skill Tags
          </h2>
          <Controller
            name="skills"
            control={control}
            render={({ field }) => (
              <SelectGroup
                label="Select evaluation tags *"
                options={SKILLS_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                multi
              />
            )}
          />
        </Card>

        {/* Config Options */}
        <Card>
          <h2 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
            <Layers size={18} className="text-[#B625D6]" /> Interview Parameters
          </h2>
          <div className="space-y-5">
            <Controller
              name="experienceLevel"
              control={control}
              render={({ field }) => (
                <SelectGroup
                  label="Experience Level"
                  options={['Fresher', 'Junior', 'Mid-Level', 'Senior', 'Lead']}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="difficulty"
              control={control}
              render={({ field }) => (
                <SelectGroup
                  label="Difficulty"
                  options={['Easy', 'Medium', 'Hard']}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="interviewType"
              control={control}
              render={({ field }) => (
                <SelectGroup
                  label="Round Type"
                  options={['Technical', 'HR', 'Mixed']}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="numQuestions"
              control={control}
              render={({ field }) => (
                <SelectGroup
                  label="Total Questions"
                  options={[5, 10, 15, 20]}
                  value={field.value}
                  onChange={(v) => field.onChange(parseInt(v))}
                />
              )}
            />
          </div>
        </Card>

        {/* Spec CTA: Start Interview -> */}
        <Button type="submit" loading={loading} variant="primary" size="lg" className="w-full py-4 text-base font-bold">
          {loading ? 'Generating AI Questions...' : (
            <>Start Interview <ArrowRight size={18} /></>
          )}
        </Button>
      </form>
    </motion.div>
  );
}
