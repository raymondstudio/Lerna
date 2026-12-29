"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  UploadCloud,
  X,
  Sparkles,
  ArrowLeft,
  Check,
  Loader2,
  FileCheck,
} from "lucide-react";
import { useCourses } from "@/hooks/use-courses";

export default function NewAssignmentPage() {
  const router = useRouter();
  const { data: courses = [] } = useCourses();

  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [mode, setMode] = useState<"answer" | "explain">("explain");
  const [typedPrompt, setTypedPrompt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File) => {
    if (selectedFile.size > 20 * 1024 * 1024) {
      setError("File size exceeds 20MB limit.");
      return;
    }
    setError(null);
    setFile(selectedFile);
    if (!title.trim()) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !typedPrompt.trim()) {
      setError("Please upload an assignment document or type your questions.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const formData = new FormData();
      formData.append("title", title.trim() || (file ? file.name : "Assignment Problem"));
      if (courseId) formData.append("courseId", courseId);
      formData.append("mode", mode);
      if (typedPrompt.trim()) formData.append("prompt", typedPrompt.trim());
      if (file) formData.append("file", file);

      const res = await fetch("/api/assignments", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to create assignment.");
      }

      router.push(`/assignments/${json.assignment.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creating assignment.");
      setSubmitting(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#faf9f5]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* ── Top Header ────────────────────────────────────────────── */}
        <div>
          <Link
            href="/assignments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525d58] hover:text-[#0d5c4d] transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Assignments</span>
          </Link>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#1c2321] flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-[#0d5c4d]" />
            <span>New Assignment</span>
          </h1>
          <p className="text-sm text-[#525d58] mt-1">
            Upload an assignment document (image or PDF) or type questions directly. Lerna will solve every problem step-by-step.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ── 1. Select Mode ──────────────────────────────────────── */}
          <div className="space-y-2.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#525d58] block">
              Tutoring Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Explain Mode */}
              <div
                onClick={() => setMode("explain")}
                className={`card-3d rounded-2xl border p-5 cursor-pointer transition-all ${
                  mode === "explain"
                    ? "bg-[#e6f2ef]/50 border-[#0d5c4d] shadow-sm"
                    : "bg-white border-[#e3dfd5] hover:border-[#0d5c4d]/35"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center text-[#0d5c4d]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  {mode === "explain" && (
                    <div className="w-5 h-5 rounded-full bg-[#0d5c4d] flex items-center justify-center text-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-[#1c2321] mb-1">Explain Mode</h3>
                <p className="text-xs text-[#525d58] leading-relaxed">
                  In-depth reasoning showing <em>why</em> formulas are chosen, step-by-step algebraic breakdowns, and intuitive conceptual explanations.
                </p>
              </div>

              {/* Answer Mode */}
              <div
                onClick={() => setMode("answer")}
                className={`card-3d rounded-2xl border p-5 cursor-pointer transition-all ${
                  mode === "answer"
                    ? "bg-[#e6f2ef]/50 border-[#0d5c4d] shadow-sm"
                    : "bg-white border-[#e3dfd5] hover:border-[#0d5c4d]/35"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center text-[#0d5c4d]">
                    <FileCheck className="w-4 h-4" />
                  </div>
                  {mode === "answer" && (
                    <div className="w-5 h-5 rounded-full bg-[#0d5c4d] flex items-center justify-center text-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-[#1c2321] mb-1">Answer Mode</h3>
                <p className="text-xs text-[#525d58] leading-relaxed">
                  Direct, concise worked solutions showing formulas, substitutions, and verified final answers without conversational narrative.
                </p>
              </div>
            </div>
          </div>

          {/* ── 2. Course & Title ───────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#525d58] block">
                Course
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full h-10 rounded-xl bg-white border border-[#e3dfd5] px-3 text-xs text-[#1c2321] focus:outline-none focus:border-[#0d5c4d] transition-colors"
              >
                <option value="">General Assignment (No Course)</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#525d58] block">
                Assignment Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Calculus Problem Set 3"
                className="w-full h-10 rounded-xl bg-white border border-[#e3dfd5] px-3 text-xs text-[#1c2321] placeholder:text-[#828c87] focus:outline-none focus:border-[#0d5c4d] transition-colors"
              />
            </div>
          </div>

          {/* ── 3. File Upload Dropzone ─────────────────────────────── */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#525d58] block">
              Upload Document (Images, PDF)
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              accept="image/png,image/jpeg,image/webp,application/pdf,text/plain"
              className="hidden"
            />

            {!file ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? "border-[#0d5c4d] bg-[#e6f2ef]/50"
                    : "border-[#d8d3c6] bg-white hover:border-[#0d5c4d]/40"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center mx-auto mb-3 text-[#0d5c4d]">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-[#1c2321] mb-1">
                  Drop your assignment file here, or <span className="text-[#0d5c4d] underline font-semibold">browse</span>
                </p>
                <p className="text-xs text-[#646e69]">
                  PNG, JPG, WebP, PDF documents up to 20MB. Multi-page PDFs supported.
                </p>
              </div>
            ) : (
              <div className="card-3d rounded-2xl border border-[#0d5c4d]/30 bg-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center text-[#0d5c4d]">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#1c2321] line-clamp-1">{file.name}</p>
                    <p className="text-[11px] text-[#646e69]">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="p-1.5 rounded-lg text-[#646e69] hover:text-[#1c2321] hover:bg-[#efece6] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* ── 4. Direct Typed Prompt ──────────────────────────────── */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#525d58] block">
              Or Type / Paste Questions Directly
            </label>
            <textarea
              value={typedPrompt}
              onChange={(e) => setTypedPrompt(e.target.value)}
              rows={4}
              placeholder="e.g. 1. Solve for x: 3x^2 - 12x + 9 = 0&#10;2. Find the derivative of f(x) = x * sin(x)..."
              className="w-full rounded-xl bg-white border border-[#e3dfd5] p-3.5 text-xs text-[#1c2321] placeholder:text-[#828c87] focus:outline-none focus:border-[#0d5c4d] transition-colors resize-y"
            />
          </div>

          {/* ── Submit CTA ──────────────────────────────────────────── */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#e3dfd5]">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={submitting}
              className="btn-tactile-white px-4 py-2 text-xs font-medium text-[#525d58] hover:text-[#1c2321] rounded-xl transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || (!file && !typedPrompt.trim())}
              className="btn-tactile-brand flex items-center gap-2 px-5 py-2.5 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing with AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Solve Assignment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
