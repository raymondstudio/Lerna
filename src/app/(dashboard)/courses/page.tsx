'use client'
import { uploadCourseMaterial } from "@/lib/uploads/course-upload";
import { getAcceptedUploadMimeTypes, isAllowedUploadMimeType } from "@/lib/uploads/constants";

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Plus, GraduationCap, Loader2, X } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useCourses, useInvalidateCourses } from '@/hooks/use-courses'


interface Course {
  id: string
  code: string
  title: string
  description?: string
  created_at: string
  uploaded_materials?: { id: string }[]
}

function formatDate(dateStr?: string) {
  if (!dateStr) return 'Unknown date'
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white border border-[#e3dfd5] rounded-2xl p-6 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="h-3 w-16 bg-[#efece6] rounded" />
        <div className="h-3 w-20 bg-[#efece6] rounded" />
      </div>
      <div className="h-5 w-3/4 bg-[#efece6] rounded mb-3" />
      <div className="h-3 w-full bg-[#f5f3ed] rounded mb-2" />
      <div className="h-3 w-2/3 bg-[#f5f3ed] rounded" />
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-28 text-center"
    >
      <div className="w-20 h-20 rounded-3xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center mb-6">
        <GraduationCap className="w-9 h-9 text-[#0d5c4d]" />
      </div>
      <h3 className="font-heading text-2xl font-semibold text-[#1c2321] mb-2">No courses yet</h3>
      <p className="text-sm text-[#525d58] max-w-xs mb-8">
        Add your first course to get started. Courses help organise your study sessions and AI tutoring.
      </p>
      <button
        onClick={onAdd}
        className="btn-tactile-brand flex items-center gap-2 px-5 py-2.5 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Course
      </button>
    </motion.div>
  )
}

// ─── Add Course Modal ─────────────────────────────────────────────────────────
interface AddCourseModalProps {
  open: boolean
  onClose: () => void
  onCreated: (course: Course) => void
}

function AddCourseModal({ open, onClose, onCreated }: AddCourseModalProps) {
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  function resetForm() {
    setCode('')
    setTitle('')
    setDescription('')
    setFile(null)
    setError(null)
  }

  function handleClose() {
    resetForm()
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim() || !title.trim()) {
      setError('Course code and title are required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          title: title.trim(),
          description: description.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to create course.')
      }
      
      const newCourse: Course = data.course;
      
      if (file && newCourse) {
        try {
          const material = await uploadCourseMaterial(newCourse.id, file);
          newCourse.uploaded_materials = [{ id: material.id }];
        } catch (uploadErr) {
          onCreated(newCourse);
          setError(uploadErr instanceof Error ? uploadErr.message : "Course saved, but its material could not be uploaded.");
          return;
        }
      }
      
      onCreated(newCourse)
      handleClose()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#1c2321]/35 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal Panel */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="card-3d pointer-events-auto w-full max-w-md bg-white border border-[#e3dfd5] rounded-2xl p-6 shadow-modal">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-[#0d5c4d]" />
                  </div>
                  <h2 className="text-base font-semibold text-[#1c2321]">Add Course</h2>
                </div>
                <button
                  onClick={handleClose}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-[#646e69] hover:text-[#1c2321] hover:bg-[#efece6] transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Course Code */}
                <div>
                  <label className="block text-xs font-medium text-[#525d58] mb-1.5 tracking-wide uppercase">
                    Course Code <span className="text-[#0d5c4d]">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MTH101"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    maxLength={12}
                    className="w-full bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-sm text-[#1c2321] placeholder:text-[#828c87] focus:outline-none focus:border-[#0d5c4d] focus:bg-white transition-colors"
                  />
                </div>

                {/* Course Title */}
                <div>
                  <label className="block text-xs font-medium text-[#525d58] mb-1.5 tracking-wide uppercase">
                    Course Title <span className="text-[#0d5c4d]">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Introduction to Calculus"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-sm text-[#1c2321] placeholder:text-[#828c87] focus:outline-none focus:border-[#0d5c4d] focus:bg-white transition-colors"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-[#525d58] mb-1.5 tracking-wide uppercase">
                    Description <span className="text-[#828c87]">(optional)</span>
                  </label>
                  <textarea
                    placeholder="Brief description of this course…"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-sm text-[#1c2321] placeholder:text-[#828c87] focus:outline-none focus:border-[#0d5c4d] focus:bg-white transition-colors resize-none"
                  />
                </div>

                {/* File Upload */}
                <div>
                  <label className="block text-xs font-medium text-[#525d58] mb-1.5 tracking-wide uppercase">
                    Course Material <span className="text-[#828c87]">(PDF, DOCX)</span>
                  </label>
                  <input
                    type="file"
                    accept={getAcceptedUploadMimeTypes()}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f && isAllowedUploadMimeType(f.type)) {
                        setFile(f);
                        setError(null);
                      } else if (f) {
                        setError("Invalid file type. Please upload a PDF, DOCX, etc.");
                        setFile(null);
                      }
                    }}
                    className="w-full bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2 text-sm text-[#414a46] file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#e6f2ef] file:text-[#0d5c4d] hover:file:bg-[#d5ebe5] focus:outline-none transition-colors"
                  />
                </div>

                {/* Error */}
                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={loading}
                    className="btn-tactile-white flex-1 py-2.5 rounded-xl text-sm font-medium text-[#525d58] hover:text-[#1c2321] transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-tactile-brand flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Creating…
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Create Course
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CoursesPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  const { data: courses = [], isLoading: fetching } = useCourses()
  const invalidateCourses = useInvalidateCourses()
  const [modalOpen, setModalOpen] = useState(false)

  function handleCourseCreated(_course: Course) {
    invalidateCourses()
  }

  // Auth loading guard
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#faf9f5] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#0d5c4d] animate-spin" />
      </div>
    )
  }

  if (!user) return null

  return (
    
      <div className="h-full overflow-y-auto bg-[#faf9f5]">
        <div className="max-w-6xl mx-auto px-6 py-10">

        {/* ── Page Header ───────────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-10">
          <div>
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2.5 mb-2"
            >
              <div className="w-8 h-8 rounded-lg bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-[#0d5c4d]" />
              </div>
              <span className="text-xs font-semibold tracking-widest text-[#0d5c4d] uppercase">
                Learning Hub
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 }}
              className="font-heading text-3xl font-bold text-[#1c2321] mb-1"
            >
              Courses
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="text-sm text-[#525d58]"
            >
              Manage and explore your enrolled courses. Get AI-powered tutoring for any subject.
            </motion.p>
          </div>

          {/* Add Course Button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            onClick={() => setModalOpen(true)}
            className="btn-tactile-brand flex items-center gap-2 px-4 py-2.5 text-white text-sm font-semibold rounded-xl transition-colors shrink-0 mt-1"
          >
            <Plus className="w-4 h-4" />
            Add Course
          </motion.button>
        </div>

        {/* ── Divider ───────────────────────────────────────────────── */}
        <div className="border-t border-[#e3dfd5] mb-8" />

        {/* ── Stats Bar ─────────────────────────────────────────────── */}
        {!fetching && courses.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="flex items-center gap-2 mb-7"
          >
            <span className="text-sm text-[#646e69]">
              {courses.length} {courses.length === 1 ? 'course' : 'courses'} enrolled
            </span>
          </motion.div>
        )}

        {/* ── Course Grid ───────────────────────────────────────────── */}
        {fetching ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState onAdd={() => setModalOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                onClick={() => {
                  router.push(`/courses/${course.id}`);
                }}
                className="card-3d group bg-white border border-[#e3dfd5] rounded-2xl p-6 hover:border-[#0d5c4d]/30 transition-all cursor-pointer"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                  <span className="text-xs font-semibold tracking-widest text-[#0d5c4d] uppercase bg-[#e6f2ef] px-2.5 py-0.5 rounded-full">
                    {course.code}
                  </span>
                  <span className="text-xs text-[#646e69]">
                    {formatDate(course.created_at)}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-[#1c2321] mb-2 group-hover:text-[#0d5c4d] transition-colors">
                  {course.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-[#525d58] line-clamp-2 mb-5">
                  {course.description || 'No description provided.'}
                </p>

                {/* Footer */}
                <div className="flex items-center gap-1.5 text-xs text-[#646e69] group-hover:text-[#0d5c4d] transition-colors font-medium">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open course</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* ── Add Course Modal ──────────────────────────────────────────── */}
      <AddCourseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCourseCreated}
      />
      </div>
    
  )
}
