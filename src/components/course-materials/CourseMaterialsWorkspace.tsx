"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookMarked, Download, FileUp, Loader2, X } from "lucide-react";
import type { MaterialReference } from "@/lib/course-materials/draft";

type Course = { id: string; code: string; title: string };
type Pack = {
  id: string;
  course_id: string;
  title: string;
  content: string;
  sources: MaterialReference[];
  research_note: string | null;
  created_at: string;
};
type GeneratedDraft = {
  coverageQuestionCount: number;
  title: string;
  content: string;
  sources: MaterialReference[];
  researchNote: string | null;
};
type PackResponse = { data?: { pack?: Pack; draft?: GeneratedDraft }; error?: { message?: string } };

export function CourseMaterialsWorkspace({ initialPackId }: { initialPackId?: string }) {
  const [questionFile, setQuestionFile] = useState<File | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [destinationCourseId, setDestinationCourseId] = useState("");
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [savedPack, setSavedPack] = useState<Pack | null>(null);
  const [savedCourseId, setSavedCourseId] = useState("");
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingPack, setLoadingPack] = useState(Boolean(initialPackId));
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const courseLoadControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!initialPackId) return;
    const controller = new AbortController();
    void fetch(`/api/course-materials/${encodeURIComponent(initialPackId)}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const payload = await response.json() as PackResponse;
        if (!response.ok || !payload.data?.pack) throw new Error(payload.error?.message || "Saved guide could not be opened.");
        setSavedPack(payload.data.pack);
        setSavedCourseId(payload.data.pack.course_id);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setActionError(error instanceof Error ? error.message : "Saved guide could not be opened.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPack(false);
      });
    return () => controller.abort();
  }, [initialPackId]);

  useEffect(() => () => courseLoadControllerRef.current?.abort(), []);

  const loadCoursesForSaving = () => {
    courseLoadControllerRef.current?.abort();
    const controller = new AbortController();
    courseLoadControllerRef.current = controller;
    setLoadingCourses(true);
    setDestinationCourseId("");
    void fetch("/api/courses?compact=true&limit=200", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json() as { courses?: Course[]; error?: string };
        if (!response.ok || !Array.isArray(payload.courses)) throw new Error(payload.error || "Courses could not be loaded.");
        setCourses(payload.courses);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setActionError(error instanceof Error ? error.message : "Courses could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCourses(false);
      });
  };

  useEffect(() => {
    if (!draft) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [draft]);

  const generate = async () => {
    if (!questionFile || generating || saving || draft) return;
    setGenerating(true);
    setActionError(null);
    setSavedPack(null);
    try {
      const form = new FormData();
      form.set("payload", JSON.stringify({ operationId: crypto.randomUUID() }));
      form.set("questionFile", questionFile);
      const response = await fetch("/api/course-materials", { method: "POST", body: form });
      const payload = await response.json() as PackResponse;
      if (!response.ok || !payload.data?.draft) throw new Error(payload.error?.message || "Course materials could not be generated.");
      setDraft(payload.data.draft);
      setDraftTitle("");
      loadCoursesForSaving();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Course materials could not be generated.");
    } finally {
      setGenerating(false);
    }
  };

  const saveDraft = async () => {
    if (!draft || !destinationCourseId || !draftTitle.trim() || saving || generating) return;
    setSaving(true);
    setActionError(null);
    try {
      const response = await fetch("/api/course-materials/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: destinationCourseId,
          title: draftTitle,
          content: draft.content,
          sources: draft.sources,
          coverageQuestionCount: draft.coverageQuestionCount,
          researchNote: draft.researchNote,
        }),
      });
      const payload = await response.json() as PackResponse;
      if (!response.ok || !payload.data?.pack) throw new Error(payload.error?.message || "The guide could not be saved.");
      setSavedPack(payload.data.pack);
      setSavedCourseId(destinationCourseId);
      setDraft(null);
      setQuestionFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The guide could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const discardDraft = () => {
    if (!window.confirm("Discard this unsaved guide? You will need to upload the question file again.")) return;
    setDraft(null);
    setDraftTitle("");
    setDestinationCourseId("");
    setQuestionFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startAnotherGuide = () => {
    setSavedPack(null);
    setSavedCourseId("");
    setDestinationCourseId("");
    setDraftTitle("");
  };

  const previewContent = draft?.content ?? savedPack?.content;
  const previewSources = draft?.sources ?? savedPack?.sources ?? [];
  const previewResearchNote = draft?.researchNote ?? savedPack?.research_note;

  return (
    <div className="h-full overflow-y-auto bg-[#0a0a0a] px-4 py-6 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-400">Study workspace</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Past-question study guides</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Upload a past-question document to create a researched, source-cited study guide. Choose a course only if you decide to save it.
            </p>
          </div>
          <Link href="/courses" className="text-sm font-medium text-cyan-300 underline-offset-4 hover:underline">
            Browse Courses Hub
          </Link>
        </header>

        {actionError && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{actionError}</p>}

        <div className="grid gap-6 lg:grid-cols-[minmax(20rem,0.8fr)_minmax(0,1.2fr)]">
          <section className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#141414] p-5 sm:p-6">
              <h2 className="text-base font-semibold">Upload past questions</h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">This upload is the only input used to generate a guide. Choose a destination course only if you decide to save it.</p>

              <div className="mt-5">
                <label htmlFor="question-file" className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <FileUp className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  Past-question document
                </label>
                <p id="question-file-help" className="mb-3 mt-1 text-xs leading-5 text-slate-500">
                  PDF, DOCX, PPTX, TXT, PNG, JPEG, or WEBP; up to 20 MiB. Selecting a file does not upload or process it.
                </p>
                <input
                  ref={fileInputRef}
                  id="question-file"
                  name="questionFile"
                  type="file"
                  accept=".pdf,.docx,.pptx,.txt,.png,.jpg,.jpeg,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,image/png,image/jpeg,image/webp"
                  aria-describedby="question-file-help"
                  disabled={generating || saving || Boolean(draft)}
                  onChange={(event) => {
                    setQuestionFile(event.target.files?.[0] ?? null);
                    setActionError(null);
                  }}
                  className="block min-h-11 w-full cursor-pointer rounded-lg border border-white/10 bg-[#0a0a0a] text-sm text-slate-300 file:mr-3 file:min-h-11 file:border-0 file:bg-white/10 file:px-3 file:text-sm file:font-semibold file:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
                {questionFile && (
                  <div className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-2 text-sm">
                    <span className="min-w-0 break-all text-slate-300">{questionFile.name}</span>
                    <button
                      type="button"
                      aria-label="Remove selected question file"
                      disabled={generating || saving}
                      onClick={() => {
                        setQuestionFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-5 rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-4 text-xs leading-5 text-slate-300">
                The file is sent for processing only after you click Generate. Images are sent to Gemini for text extraction. Extracted questions and retrieved excerpts are sent to Lerna’s configured AI provider to draft the guide; Wikipedia receives bounded keywords, not the full question text. The original file is not stored.
              </div>
              <button
                type="button"
                onClick={() => void generate()}
                disabled={generating || saving || Boolean(draft) || !questionFile}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating
                  ? <><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />Researching and writing…</>
                  : <><BookMarked className="h-4 w-4" aria-hidden="true" />Generate from uploaded questions</>}
              </button>
              <p className="mt-2 text-center text-xs text-slate-500">The result is a question-derived study aid, not an official or complete syllabus.</p>
            </div>

            {draft && (
              <section className="rounded-2xl border border-cyan-400/20 bg-[#141414] p-5 sm:p-6" aria-labelledby="save-guide-heading">
                <h2 id="save-guide-heading" className="text-base font-semibold">Save to Courses Hub</h2>
                <p className="mt-1 text-sm text-slate-400">Saving is optional. Choose the destination course and title yourself.</p>

                <label htmlFor="destination-course" className="mt-4 block text-sm font-medium text-slate-200">Destination course</label>
                <select
                  id="destination-course"
                  name="destinationCourse"
                  value={destinationCourseId}
                  onChange={(event) => setDestinationCourseId(event.target.value)}
                  disabled={loadingCourses || saving}
                  className="mt-2 min-h-11 w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <option value="">Choose a course</option>
                  {courses.map((course) => <option key={course.id} value={course.id}>{course.code} — {course.title}</option>)}
                </select>
                {loadingCourses && <p role="status" className="mt-2 text-xs text-slate-400">Loading courses…</p>}
                {!loadingCourses && courses.length === 0 && (
                  <p className="mt-2 text-xs text-amber-200">No courses are available. Create one in <Link href="/courses" className="underline underline-offset-2">Courses Hub</Link> before saving.</p>
                )}

                <label htmlFor="guide-title" className="mt-4 block text-sm font-medium text-slate-200">Guide title</label>
                <p className="mt-1 text-xs text-slate-500">Suggested: {draft.title}</p>
                <input
                  id="guide-title"
                  name="guideTitle"
                  type="text"
                  maxLength={200}
                  value={draftTitle}
                  onChange={(event) => setDraftTitle(event.target.value)}
                  placeholder="Enter a title for this guide…"
                  autoComplete="off"
                  className="mt-2 min-h-11 w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-3 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => void saveDraft()}
                    disabled={saving || loadingCourses || !destinationCourseId || !draftTitle.trim()}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-400 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? <><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />Saving…</> : "Save to selected course"}
                  </button>
                  <button type="button" onClick={discardDraft} className="min-h-11 rounded-lg border border-white/10 px-4 text-sm font-medium text-slate-200 hover:bg-white/5">
                    Discard draft
                  </button>
                </div>
              </section>
            )}

            {savedPack && savedCourseId && (
              <p role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-100">
                Saved to Courses Hub. <Link href={`/courses/${encodeURIComponent(savedCourseId)}`} className="font-semibold underline underline-offset-2">Open course</Link>
              </p>
            )}
          </section>

          <section className="min-w-0" aria-label="Study guide preview">
            {loadingPack ? (
              <p role="status" className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#141414] p-6 text-sm text-slate-400"><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />Loading saved guide…</p>
            ) : previewContent ? (
              <article id="course-material-print" className="course-material-print rounded-2xl border border-white/10 bg-[#141414] p-5 sm:p-7">
                <div className="course-material-no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <span role="status" aria-live="polite" className={`text-xs font-semibold uppercase tracking-wider ${draft ? "text-amber-300" : "text-emerald-300"}`}>
                    {draft ? "Unsaved generated guide" : "Saved study guide"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {draft && <button type="button" onClick={discardDraft} className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-sm font-medium text-slate-200 hover:bg-white/5">Discard draft</button>}
                    {savedPack && <button type="button" onClick={startAnotherGuide} className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-sm font-medium text-slate-200 hover:bg-white/5">Create another</button>}
                    <button type="button" onClick={() => window.print()} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-cyan-400 px-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300">
                      <Download className="h-4 w-4" aria-hidden="true" />Save as PDF
                    </button>
                  </div>
                </div>

                <div className="course-material-content markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{previewContent}</ReactMarkdown>
                </div>

                <section className="mt-8 border-t border-white/10 pt-5" aria-labelledby="guide-sources-heading">
                  <h2 id="guide-sources-heading" className="text-base font-semibold">Sources and attributions</h2>
                  <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-300">
                    {previewSources.map((source) => (
                      <li key={source.id} id={`source-${source.id}`}>
                        <span className="font-semibold">[{source.id}]</span>{" "}
                        {source.url ? (
                          <a href={source.url} target="_blank" rel="noopener noreferrer" className="break-words text-cyan-300 underline underline-offset-2">{source.title}</a>
                        ) : <span>{source.title}</span>}
                        {source.locator && <span className="text-slate-400"> ({source.locator})</span>}
                        {source.license && (
                          <span className="text-slate-400"> — Wikipedia contributors;{" "}
                            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{source.license}</a>
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                  {previewSources.some((source) => source.type === "wikipedia") && (
                    <p className="mt-4 text-xs leading-5 text-slate-500">
                      Wikipedia article text is licensed under CC BY-SA 4.0. This guide includes original AI-generated explanations based on those sources; share adaptations under compatible terms where required. This is a question-derived study aid, not an official syllabus.
                    </p>
                  )}
                  {previewResearchNote && <p className="mt-3 text-xs text-amber-300">{previewResearchNote}</p>}
                </section>
              </article>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111] p-6 text-center">
                <BookMarked className="h-8 w-8 text-cyan-400" aria-hidden="true" />
                <h2 className="mt-3 font-semibold">Your guide will appear here</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">Upload a past-question document, then explicitly generate the researched guide.</p>
                {generating && <p role="status" className="mt-4 inline-flex items-center gap-2 text-sm text-cyan-200"><Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />Extracting questions, researching references, and drafting…</p>}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
