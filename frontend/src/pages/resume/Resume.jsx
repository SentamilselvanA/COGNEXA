import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Trash2, Download, RefreshCw, User, Briefcase, GraduationCap, Code } from 'lucide-react';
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
    if (file.type !== 'application/pdf') return toast.error('Only PDF files are allowed');
    if (file.size > 5 * 1024 * 1024) return toast.error('File size must be under 5MB');

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);
    try {
      const res = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(res.data);
      toast.success('Resume uploaded and parsed successfully!');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      fileRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete your resume?')) return;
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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Resume</h1>
          <p className="text-gray-400 text-sm mt-1">Upload your resume for AI-powered parsing and personalized questions</p>
        </div>
      </div>

      {!resume ? (
        <Card className="text-center py-16">
          <div className="w-20 h-20 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mx-auto mb-4">
            <Upload size={36} className="text-primary-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Upload Your Resume</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Upload a PDF resume. Our AI will extract your skills, experience, and education to personalize your interview questions.
          </p>
          <input ref={fileRef} type="file" accept=".pdf" onChange={handleUpload} className="hidden" />
          <Button onClick={() => fileRef.current.click()} loading={uploading} size="lg">
            <Upload size={18} /> Choose PDF File
          </Button>
          <p className="text-xs text-gray-600 mt-3">Max 5MB · PDF only</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Info */}
          <Card>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                  <FileText size={22} className="text-red-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">{resume.original_name}</p>
                  <p className="text-xs text-gray-500">Uploaded {new Date(resume.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={handleDownload}>
                  <Download size={14} /> Download
                </Button>
                <input ref={fileRef} type="file" accept=".pdf" onChange={handleUpload} className="hidden" />
                <Button variant="outline" size="sm" onClick={() => fileRef.current.click()} loading={uploading}>
                  <RefreshCw size={14} /> Replace
                </Button>
                <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>
                  <Trash2 size={14} /> Delete
                </Button>
              </div>
            </div>
          </Card>

          {/* Parsed Data */}
          {parsed && Object.keys(parsed).length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Personal Info */}
              <Card>
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <User size={16} className="text-primary-400" /> Personal Info
                </h3>
                <div className="space-y-2 text-sm">
                  {[['Name', parsed.name], ['Email', parsed.email], ['Phone', parsed.phone], ['Location', parsed.location]].map(([k, v]) =>
                    v ? (
                      <div key={k} className="flex gap-2">
                        <span className="text-gray-500 w-20 flex-shrink-0">{k}:</span>
                        <span className="text-gray-300">{v}</span>
                      </div>
                    ) : null
                  )}
                  {parsed.summary && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <p className="text-gray-500 text-xs mb-1">Summary</p>
                      <p className="text-gray-300 text-xs leading-relaxed">{parsed.summary}</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Skills */}
              <Card>
                <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                  <Code size={16} className="text-primary-400" /> Skills
                </h3>
                {parsed.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {parsed.skills.map((s) => (
                      <Badge key={s} color="primary">{s}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No skills extracted</p>
                )}
              </Card>

              {/* Experience */}
              {parsed.experience?.length > 0 && (
                <Card>
                  <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                    <Briefcase size={16} className="text-primary-400" /> Experience
                  </h3>
                  <div className="space-y-4">
                    {parsed.experience.map((exp, i) => (
                      <div key={i} className="border-l-2 border-primary-500/30 pl-4">
                        <p className="font-medium text-white text-sm">{exp.title}</p>
                        <p className="text-primary-400 text-xs">{exp.company} · {exp.duration}</p>
                        {exp.description && <p className="text-gray-400 text-xs mt-1 leading-relaxed">{exp.description}</p>}
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Education */}
              {parsed.education?.length > 0 && (
                <Card>
                  <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                    <GraduationCap size={16} className="text-primary-400" /> Education
                  </h3>
                  <div className="space-y-3">
                    {parsed.education.map((edu, i) => (
                      <div key={i} className="border-l-2 border-accent-500/30 pl-4">
                        <p className="font-medium text-white text-sm">{edu.degree}</p>
                        <p className="text-accent-400 text-xs">{edu.institution} · {edu.year}</p>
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
