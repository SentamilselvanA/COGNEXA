import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Trash2, Download, RefreshCw, User, Briefcase, GraduationCap, Code, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../lib/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function Resume() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef();

  const fetchResume = () => {
    setLoading(true);
    api.get('/resume')
      .then((res) => setResume(res.data))
      .catch((err) => {
        if (err.response?.status !== 404) toast.error('Failed to load resume');
        setResume(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchResume(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF documents are supported');
    if (file.size > 5 * 1024 * 1024) return toast.error('File size must be under 5MB');

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);
    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(res.data);
      toast.success('Resume parsed and analyzed successfully!');
    } catch {
      toast.error('Upload or parsing failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete your stored resume?')) return;
    setDeleting(true);
    try {
      await api.delete('/resume');
      setResume(null);
      toast.success('Resume deleted');
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = () => {
    window.open('/api/resume/download', '_blank');
  };

  if (loading) return <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>;

  const parsed = resume?.parsed_data || {};

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-5xl mx-auto">
      {/* Hidden PDF file input */}
      <input ref={fileRef} type="file" accept=".pdf" onChange={handleUpload} className="hidden" />

      {/* Spec #18 Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6]">PROFILE ANALYZER</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151522] tracking-tight">Resume Analysis</h1>
          <p className="text-xs text-[#5F6070] mt-0.5">Upload your resume and let Cognexa analyze your profile and extract skills.</p>
        </div>
        {resume && <Badge color="green" size="md">Parsed Active</Badge>}
      </div>

      {!resume ? (
        /* Spec #18 Upload Card */
        <Card topGradient className="text-center py-16 bg-white">
          <div className="w-20 h-20 rounded-3xl bg-[#F4E8FF] flex items-center justify-center mx-auto mb-4">
            <Upload size={36} className="text-[#B625D6]" />
          </div>
          <h2 className="text-xl font-bold text-[#151522] mb-1">Drag & Drop Your Resume Here</h2>
          <p className="text-xs text-[#5F6070] mb-6 max-w-md mx-auto leading-relaxed">
            PDF / DOCX / TXT. Our AI parser extracts core skills, experience, and education to personalize your interview questions.
          </p>
          <Button onClick={() => fileRef.current?.click()} loading={uploading} variant="primary" size="lg">
            <Upload size={18} /> Upload Resume
          </Button>
          <p className="text-[11px] text-[#8A8B98] mt-3 font-medium">Maximum file size 5MB</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Card */}
          <Card topGradient>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center flex-shrink-0 text-red-600">
                  <FileText size={22} />
                </div>
                <div>
                  <p className="font-bold text-[#151522] text-base">{resume.original_name}</p>
                  <p className="text-xs text-[#5F6070]">Uploaded {new Date(resume.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-wrap">
                <Button variant="secondary" size="sm" onClick={handleDownload}>
                  <Download size={14} /> Download
                </Button>
                <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} loading={uploading}>
                  <RefreshCw size={14} /> Replace
                </Button>
                <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>
                  <Trash2 size={14} /> Delete
                </Button>
              </div>
            </div>
          </Card>

          {/* Parsed Overview Grid (Spec #18) */}
          {parsed && Object.keys(parsed).length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Personal Candidate Info */}
              <Card>
                <h3 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
                  <User size={18} className="text-[#B625D6]" /> Candidate Profile
                </h3>
                <div className="space-y-2 text-xs sm:text-sm">
                  {[
                    ['Full Name', parsed.name],
                    ['Email Address', parsed.email],
                    ['Phone', parsed.phone],
                    ['Location', parsed.location]
                  ].map(([k, v]) =>
                    v ? (
                      <div key={k} className="flex gap-2 p-2 rounded-xl bg-[#FAFAFC] border border-[#E9E7EF]">
                        <span className="text-[#8A8B98] font-bold w-28 flex-shrink-0">{k}:</span>
                        <span className="text-[#151522] font-semibold">{v}</span>
                      </div>
                    ) : null
                  )}
                  {parsed.summary && (
                    <div className="mt-4 pt-3 border-t border-[#E9E7EF]">
                      <p className="text-[#8A8B98] text-[10px] font-bold uppercase tracking-wider mb-1">ATS Summary</p>
                      <p className="text-[#5F6070] text-xs leading-relaxed bg-[#FAFAFC] p-3 rounded-xl border border-[#E9E7EF]">{parsed.summary}</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Skills Tags */}
              <Card>
                <h3 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
                  <Code size={18} className="text-[#B625D6]" /> Extracted Skill Matrix
                </h3>
                {parsed.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {parsed.skills.map((s) => <Badge key={s} color="primary" size="sm">{s}</Badge>)}
                  </div>
                ) : (
                  <p className="text-[#8A8B98] text-xs">No explicit technical skills extracted</p>
                )}
              </Card>

              {/* Work Experience */}
              {parsed.experience?.length > 0 && (
                <Card>
                  <h3 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
                    <Briefcase size={18} className="text-[#B625D6]" /> Work Experience
                  </h3>
                  <div className="space-y-4">
                    {parsed.experience.map((exp, i) => (
                      <div key={i} className="border-l-2 border-[#B625D6] pl-4 py-1">
                        <p className="font-bold text-[#151522] text-sm">{exp.title}</p>
                        <p className="text-[#B625D6] text-xs font-semibold">{exp.company} · {exp.duration}</p>
                        {exp.description && <p className="text-[#5F6070] text-xs mt-1.5 leading-relaxed">{exp.description}</p>}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Education */}
              {parsed.education?.length > 0 && (
                <Card>
                  <h3 className="font-bold text-[#151522] flex items-center gap-2 mb-4 text-base">
                    <GraduationCap size={18} className="text-[#D946EF]" /> Education
                  </h3>
                  <div className="space-y-3">
                    {parsed.education.map((edu, i) => (
                      <div key={i} className="border-l-2 border-[#D946EF] pl-4 py-1">
                        <p className="font-bold text-[#151522] text-sm">{edu.degree}</p>
                        <p className="text-[#D946EF] text-xs font-semibold">{edu.institution} · {edu.year}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
