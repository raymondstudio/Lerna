'use client';
import { uploadCourseMaterial } from "@/lib/uploads/course-upload";

import React, { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Timer,
  Trophy,
  Plus,
  Trash2,
  Edit,
  ArrowLeft,
  Loader2,
  FileText,
  Paperclip,
  CheckCircle2,
  GraduationCap,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

import { isAllowedUploadMimeType, getAcceptedUploadMimeTypes } from '@/lib/uploads/constants';

type Course = {
  id: string;
  code: string;
  title: string;
  description?: string;
  created_at: string;
};

type Material = {
  id: string;
  file_name: string;
  file_type: string;
  status: string;
  created_at: string;
};

type StudySession = {
  id: string;
  duration_seconds: number;
  status: string;
};

type Quiz = {
  id: string;
  score: number;
  total_questions: number;
};

type CourseStudyGuide = {
  id: string;
  title: string;
  created_at: string;
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function CourseDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return <CourseDetailsContent key={resolvedParams.id} courseId={resolvedParams.id} />;
}
function CourseDetailsContent({ courseId }: { courseId: string }) {
  
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Data states
  const [course, setCourse] = useState<Course | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [studyGuides, setStudyGuides] = useState<CourseStudyGuide[]>([]);
  const [studyGuidesError, setStudyGuidesError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal / UI states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [editCode, setEditCode] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    const controller = new AbortController();
    void fetch('/api/courses/'+encodeURIComponent(courseId), { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('Course details unavailable.');
        const payload = await response.json();
        if (controller.signal.aborted) return;
        const data = payload.data;
        setCourse(data.course); setMaterials(data.materials); setSessions(data.sessions); setQuizzes(data.quizzes);
        setEditCode(data.course.code); setEditTitle(data.course.title); setEditDesc(data.course.description || '');
      })
      .catch(() => { if (!controller.signal.aborted) router.push('/courses'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [courseId, user?.id, router]);

  useEffect(() => {
    if (!user?.id) return;
    const controller = new AbortController();
    void fetch(`/api/course-materials?courseId=${encodeURIComponent(courseId)}`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok || !Array.isArray(payload.data?.packs)) throw new Error(payload.error?.message || 'Study guides could not be loaded.');
        setStudyGuides(payload.data.packs);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setStudyGuidesError(error instanceof Error ? error.message : 'Study guides could not be loaded.');
      });
    return () => controller.abort();
  }, [courseId, user?.id]);

  // Auth check
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  // ─── Actions ───────────────────────────────────────────────────────────────

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCode.trim() || !editTitle.trim()) return;

    setIsSaving(true);
    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: editCode.trim(),
          title: editTitle.trim(),
          description: editDesc.trim(),
        }),
      });

      if (res.ok) {
        const payload = await res.json();
        setCourse(payload.data.course);
        setEditModalOpen(false);
      } else {
        alert('Failed to update course details.');
      }
    } catch (e) {
      alert('An error occurred. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCourse = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        router.push('/courses');
      } else {
        alert('Failed to delete course.');
      }
    } catch (e) {
      alert('An error occurred.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isAllowedUploadMimeType(file.type)) {
      alert('Invalid file format. Please upload PDF or Word document.');
      return;
    }

    setIsUploading(true);
    try {
      const material = await uploadCourseMaterial(courseId, file);
      setMaterials((prev) => [material, ...prev]);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : 'Failed to upload material.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteMaterial = async (matId: string) => {
    if (!confirm('Are you sure you want to remove this study material?')) return;

    try {
      const res = await fetch(`/api/materials/${matId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setMaterials((prev) => prev.filter((m) => m.id !== matId));
      } else {
        alert('Failed to delete material.');
      }
    } catch (e) {
      alert('An error occurred.');
    }
  };

  const handleOpenMaterial = async (matId: string) => {
    try {
      const res = await fetch(`/api/materials/${matId}/view`, { method: 'POST' });
      const payload = await res.json();
      if (payload.success && payload.data?.signedUrl) {
        window.open(payload.data.signedUrl, '_blank', 'noopener,noreferrer');
      } else {
        alert('Failed to open preview link.');
      }
    } catch (e) {
      alert('Unable to load file preview.');
    }
  };

  // ─── Stat Computations ──────────────────────────────────────────────────────
  const totalStudyTime = sessions.reduce((acc, s) => acc + (s.duration_seconds || 0), 0);
  
  const avgQuizAccuracy = quizzes.length > 0
    ? Math.round(quizzes.reduce((acc, q) => acc + (q.score || 0), 0) / quizzes.length)
    : 0;

  function formatTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m`;
    return `${seconds}s`;
  }

  if (loading || authLoading) {
    return (
      
        <div className="h-full overflow-y-auto bg-[#faf9f5] text-[#1c2321] font-body px-6 py-8 animate-pulse">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="h-4 bg-[#efece6] rounded w-16" />
            <div className="rounded-3xl border border-[#e3dfd5] bg-white p-8 space-y-4">
              <div className="h-6 bg-[#efece6] rounded w-1/4" />
              <div className="h-10 bg-[#efece6] rounded w-3/4" />
              <div className="h-4 bg-[#f5f3ed] rounded w-1/2" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-32 bg-white border border-[#e3dfd5] rounded-2xl" />
              <div className="h-32 bg-white border border-[#e3dfd5] rounded-2xl" />
              <div className="h-32 bg-white border border-[#e3dfd5] rounded-2xl" />
            </div>
          </div>
        </div>
      
    );
  }

  if (!course) return null;

  return (
    <>
      <div className="h-full overflow-y-auto bg-[#faf9f5] text-[#1c2321] font-body px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Top navigation row */}
          <button
            onClick={() => router.push('/courses')}
            className="flex items-center gap-2 text-xs font-semibold text-[#525d58] hover:text-[#0d5c4d] transition-colors uppercase tracking-widest"
          >
            <ArrowLeft size={14} />
            Back to Hub
          </button>

          {/* Glassmorphic header card */}
          <div className="card-3d relative rounded-3xl border border-[#e3dfd5] bg-white p-8 flex flex-col md:flex-row md:items-start justify-between gap-6 overflow-hidden">
            <div className="space-y-3 z-10">
              <span className="inline-block px-3 py-1 bg-[#e6f2ef] border border-[#0d5c4d]/20 text-[#0d5c4d] text-xs font-semibold uppercase tracking-widest rounded-full">
                {course.code}
              </span>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-[#1c2321]">{course.title}</h1>
              <p className="text-[#525d58] text-sm max-w-2xl leading-relaxed">
                {course.description || 'No description provided for this course. Click Edit to add details.'}
              </p>
            </div>

            <div className="flex gap-2 z-10 shrink-0">
              <button
                onClick={() => setEditModalOpen(true)}
                className="p-2.5 bg-[#faf9f5] hover:bg-[#efece6] border border-[#e3dfd5] rounded-xl transition-all text-[#525d58] hover:text-[#1c2321]"
                title="Edit Course"
              >
                <Edit size={16} />
              </button>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                className="p-2.5 bg-[#faf9f5] hover:bg-red-50 border border-red-200 rounded-xl transition-all text-red-600 hover:text-red-700"
                title="Delete Course"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: 'Study Time',
                value: formatTime(totalStudyTime),
                desc: 'Across all active sessions',
                icon: Timer,
              },
              {
                label: 'Sessions Completed',
                value: sessions.length.toString(),
                desc: 'Focus sessions logged',
                icon: BookOpen,
              },
              {
                label: 'Avg Quiz Accuracy',
                value: `${avgQuizAccuracy}%`,
                desc: 'Practice scores computed',
                icon: Trophy,
              },
            ].map(({ label, value, desc, icon: Icon }) => (
              <div
                key={label}
                className="card-3d bg-white border border-[#e3dfd5] rounded-2xl p-5 flex items-start gap-4"
              >
                <div className="p-3 bg-[#e6f2ef] rounded-xl border border-[#0d5c4d]/20 text-[#0d5c4d]">
                  <Icon size={18} />
                </div>
                <div className="space-y-1">
                  <span className="text-2xl font-black text-[#1c2321] tracking-tight">{value}</span>
                  <p className="text-xs font-semibold text-[#414a46] leading-none">{label}</p>
                  <p className="text-[10px] text-[#646e69] leading-none">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Workspace launch zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div
              onClick={() => router.push(`/study?courseId=${courseId}`)}
              className="card-3d bg-white border border-[#e3dfd5] hover:border-[#0d5c4d]/35 rounded-2xl p-6 cursor-pointer group transition-all"
            >
              <Timer size={22} className="text-[#0d5c4d] group-hover:scale-110 transition-transform mb-3" />
              <h3 className="text-sm font-semibold text-[#1c2321] group-hover:text-[#0d5c4d] transition-colors">Start Study Session</h3>
              <p className="text-xs text-[#646e69] mt-1 leading-relaxed">Launch Pomodoro timer and log completions to compute study statistics.</p>
            </div>

            <div
              onClick={() => router.push(`/quiz?courseId=${courseId}`)}
              className="card-3d bg-white border border-[#e3dfd5] hover:border-[#0d5c4d]/35 rounded-2xl p-6 cursor-pointer group transition-all"
            >
              <GraduationCap size={22} className="text-[#0d5c4d] group-hover:scale-110 transition-transform mb-3" />
              <h3 className="text-sm font-semibold text-[#1c2321] group-hover:text-[#0d5c4d] transition-colors">Practice Quizzes</h3>
              <p className="text-xs text-[#646e69] mt-1 leading-relaxed">Test your understanding by generating tailored AI question sets.</p>
            </div>

            <div
              onClick={() => router.push(`/chat?courseId=${courseId}`)} // Note: standard chat view
              className="card-3d bg-white border border-[#e3dfd5] hover:border-[#0d5c4d]/35 rounded-2xl p-6 cursor-pointer group transition-all"
            >
              <MessageSquare size={22} className="text-[#0d5c4d] group-hover:scale-110 transition-transform mb-3" />
              <h3 className="text-sm font-semibold text-[#1c2321] group-hover:text-[#0d5c4d] transition-colors">Chat with AI Tutor</h3>
              <p className="text-xs text-[#646e69] mt-1 leading-relaxed">Ask study questions and retrieve references from uploaded course materials.</p>
            </div>
            <Link
              href="/course-materials"
              className="card-3d rounded-2xl border border-[#e3dfd5] bg-white p-6 transition-all hover:border-[#0d5c4d]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d] group"
            >
              <FileText size={22} className="mb-3 text-[#0d5c4d] transition-transform group-hover:scale-110" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#1c2321] transition-colors group-hover:text-[#0d5c4d]">Generate from Past Questions</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#646e69]">Upload question papers to create source-cited study guides.</p>
            </Link>
          </div>

          <section className="card-3d rounded-2xl border border-[#e3dfd5] bg-white p-6" aria-labelledby="generated-guides-heading">
            <h2 id="generated-guides-heading" className="flex items-center gap-2 text-lg font-bold text-[#1c2321]">
              <FileText size={18} className="text-[#0d5c4d]" aria-hidden="true" />
              Generated study guides
            </h2>
            {studyGuidesError ? (
              <p role="alert" className="mt-4 text-sm text-red-700">{studyGuidesError}</p>
            ) : studyGuides.length === 0 ? (
              <p className="mt-4 text-sm text-[#646e69]">Guides you explicitly save to this course will appear here.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {studyGuides.map(guide => (
                  <li key={guide.id}>
                    <Link
                      href={`/course-materials?packId=${encodeURIComponent(guide.id)}`}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-[#e3dfd5] bg-[#faf9f5] px-3 py-2 text-sm text-[#1c2321] hover:border-[#0d5c4d]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]"
                    >
                      <span className="min-w-0 truncate">{guide.title}</span>
                      <span className="shrink-0 text-xs font-medium text-[#0d5c4d]">Open guide</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Materials Section */}
          <div className="card-3d bg-white border border-[#e3dfd5] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#e3dfd5] pb-4">
              <h2 className="text-lg font-bold text-[#1c2321] flex items-center gap-2">
                <Paperclip size={18} className="text-[#0d5c4d]" />
                Course Materials
              </h2>
              
              <label className="btn-tactile-brand flex items-center gap-1.5 px-4 py-2 text-white font-semibold text-xs rounded-xl cursor-pointer transition-colors">
                <Plus size={14} />
                Upload Document
                <input
                  type="file"
                  accept={getAcceptedUploadMimeTypes()}
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>

            {isUploading && (
              <div className="flex items-center gap-3 px-4 py-3 bg-[#e6f2ef] border border-[#0d5c4d]/20 text-[#0d5c4d] rounded-xl text-sm">
                <Loader2 size={16} className="animate-spin shrink-0" />
                Uploading document to course files…
              </div>
            )}

            {materials.length === 0 ? (
              <div className="text-center py-12 bg-[#faf9f5] border border-[#e3dfd5] rounded-xl text-[#646e69] text-sm">
                No materials uploaded for this course yet. Add documents to scope AI queries!
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {materials.map((mat) => (
                  <div
                    key={mat.id}
                    className="flex items-center justify-between p-4 bg-[#faf9f5] border border-[#e3dfd5] hover:border-[#0d5c4d]/30 rounded-2xl transition-all group/mat"
                  >
                    <div
                      onClick={() => handleOpenMaterial(mat.id)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer"
                    >
                      <div className="p-2.5 bg-white border border-[#e3dfd5] rounded-lg text-[#525d58] group-hover/mat:text-[#0d5c4d] transition-colors">
                        <FileText size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1c2321] group-hover/mat:text-[#0d5c4d] truncate">
                          {mat.file_name}
                        </p>
                        <p className="text-[10px] text-[#646e69]">
                          Uploaded on {new Date(mat.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        mat.status === 'ready' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {mat.status}
                      </span>
                      <button
                        onClick={() => handleDeleteMaterial(mat.id)}
                        className="p-2 bg-white hover:bg-red-50 text-[#646e69] hover:text-red-600 border border-[#e3dfd5] rounded-lg transition-all"
                        title="Remove Material"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ─── Edit Course Modal ─── */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2321]/35 backdrop-blur-sm px-4">
          <div className="card-3d w-full max-w-md bg-white border border-[#e3dfd5] rounded-3xl p-6 space-y-6 shadow-modal">
            <h2 className="text-xl font-bold text-[#1c2321]">Edit Course Details</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">Course Code</label>
                <input
                  type="text"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                  placeholder="e.g. PHYS 101"
                  className="bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-sm text-[#1c2321] focus:outline-none focus:border-[#0d5c4d] focus:bg-white"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">Course Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="e.g. Intro to Quantum Mechanics"
                  className="bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-sm text-[#1c2321] focus:outline-none focus:border-[#0d5c4d] focus:bg-white"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">Description</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Course outline or study topics…"
                  rows={3}
                  className="bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-sm text-[#1c2321] focus:outline-none focus:border-[#0d5c4d] focus:bg-white resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="btn-tactile-white flex-1 py-2.5 text-[#525d58] hover:text-[#1c2321] rounded-xl text-sm font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-tactile-brand flex-1 py-2.5 disabled:opacity-40 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-1.5"
                >
                  {isSaving && <Loader2 size={13} className="animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation Modal ─── */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2321]/35 backdrop-blur-sm px-4">
          <div className="card-3d w-full max-w-sm bg-white border border-[#e3dfd5] rounded-3xl p-6 text-center space-y-6 shadow-modal">
            <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-600">
              <Trash2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1c2321]">Delete Course?</h2>
              <p className="text-[#525d58] text-xs mt-1 leading-relaxed">
                This action is irreversible. All uploaded materials, sessions logs, and quiz results linked to this course will be dissociated.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="btn-tactile-white flex-1 py-2.5 text-[#525d58] hover:text-[#1c2321] rounded-xl text-sm font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCourse}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-1.5"
              >
                {isDeleting && <Loader2 size={13} className="animate-spin" />}
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
