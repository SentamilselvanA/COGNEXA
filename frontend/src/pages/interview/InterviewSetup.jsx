import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm, Controller } from 'react-hook-form';
import { Mic, Building2, Code, Layers, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const SKILLS_OPTIONS = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'C++', 'Go', 'Ruby', 'PHP', 'GraphQL', 'REST API', 'System Design'];

const SelectGroup = ({ label, options, value, onChange, multi = false }) => (
  <div>
    <label className="text-sm font-medium text-gray-300 block mb-2">{label}</label>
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
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all border ${
              selected
                ? 'bg-primary-500/20 border-primary-500/50 text-primary-300'
                : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-white'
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
  const { register, handleSubmit, control, formState: { errors } } = useForm({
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

  const onSubmit = async (data) => {
    if (!data.skills?.length) return toast.error('Select at least one skill');
    setLoading(true);
    try {
      const res = await api.post('/interview/sessions', data);
      toast.success('Interview ready!');
      navigate(`/interview/${res.data.session.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate interview');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Mic size={24} className="text-primary-400" /> Setup Interview
        </h1>
        <p className="text-gray-400 text-sm mt-1">Configure your AI-powered interview session</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
            <Building2 size={16} className="text-primary-400" /> Company & Role
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Company (optional)"
              placeholder="e.g. Amazon, Google"
              {...register('company')}
            />
            <Input
              label="Role *"
              placeholder="e.g. Backend Developer"
              error={errors.role?.message}
              {...register('role', { required: 'Role is required' })}
            />
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
            <Code size={16} className="text-primary-400" /> Skills
          </h2>
          <Controller
            name="skills"
            control={control}
            render={({ field }) => (
              <SelectGroup
                label="Select your skills *"
                options={SKILLS_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                multi
              />
            )}
          />
          <Input
            className="mt-3"
            placeholder="Or type custom skills (comma separated)"
            onBlur={(e) => {
              // handled via controller
            }}
          />
        </Card>

        <Card>
          <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
            <Layers size={16} className="text-primary-400" /> Interview Configuration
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
                  label="Interview Type"
                  options={['Technical', 'HR', 'Mixed']}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <div>
              <label className="text-sm font-medium text-gray-300 block mb-2">Number of Questions</label>
              <Controller
                name="numQuestions"
                control={control}
                render={({ field }) => (
                  <SelectGroup
                    label=""
                    options={[5, 10, 15, 20]}
                    value={field.value}
                    onChange={(v) => field.onChange(parseInt(v))}
                  />
                )}
              />
            </div>
          </div>
        </Card>

        <Button type="submit" loading={loading} size="lg" className="w-full">
          {loading ? 'Generating Questions with AI...' : (
            <><Mic size={18} /> Start Interview <ChevronRight size={18} /></>
          )}
        </Button>
      </form>
    </motion.div>
  );
}
