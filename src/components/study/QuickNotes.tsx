"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, Check, Loader2, NotebookPen } from "lucide-react";
import type { usePersistedNotes } from "@/hooks/use-persisted-notes";

export function QuickNotes({ notes, disabled = false }: { notes: ReturnType<typeof usePersistedNotes>; disabled?: boolean }) {
  return <SessionQuickNotes key={notes.sessionId ?? 'loading'} notes={notes} disabled={disabled} />;
}

function SessionQuickNotes({ notes, disabled = false }: { notes: ReturnType<typeof usePersistedNotes>; disabled?: boolean }) {
  const id = useId();
  const [variants, setVariants] = useState<Array<{ id: string; content: string; preservedAt: string }> | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const recoveryAbort = useRef<AbortController | null>(null);
  useEffect(() => () => recoveryAbort.current?.abort(), []);
  const loadVersions = async () => {
    if (!notes.sessionId || recoveryLoading) return;
    const abort = new AbortController();
    recoveryAbort.current = abort;
    setRecoveryLoading(true);
    setRecoveryError(null);
    try {
      const response = await fetch(`/api/study-sessions/${encodeURIComponent(notes.sessionId)}?notesOnly=true&noteVariants=true`, { signal: abort.signal });
      const payload = await response.json();
      if (!response.ok || !payload.success) throw new Error(payload.error?.message ?? "Earlier note versions could not be loaded.");
      if (!abort.signal.aborted) setVariants(payload.data.noteVariants ?? []);
    } catch (caught) { if (!abort.signal.aborted) setRecoveryError(caught instanceof Error ? caught.message : "Earlier note versions could not be loaded."); }
    finally { if (!abort.signal.aborted) setRecoveryLoading(false); }
  };
  const labels = { saved: "Saved", saving: "Saving…", unsaved: "Unsaved", failed: "Save failed — retry", conflict: "Conflicting changes" };
  const copyDraft = () => {
    const url = URL.createObjectURL(new Blob([notes.value], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "lerna-note-draft.txt";
    link.click();
    URL.revokeObjectURL(url);
  };
  return <div className="flex flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[#1c2321]">
      <label htmlFor={id} className="flex items-center gap-2"><NotebookPen size={15} className="text-[#0d5c4d]" />Quick Notes</label>
      <span role="status" aria-live="polite" className="flex items-center gap-1 text-xs font-normal text-[#646e69]">
        {notes.status === "saved" ? <Check size={12} className="text-emerald-600" /> : notes.status === "saving" ? <Loader2 size={12} className="animate-spin text-[#0d5c4d]" /> : <AlertCircle size={12} className="text-amber-600" />}
        {labels[notes.status]}
      </span>
    </div>
    <textarea id={id} value={notes.value} onChange={event => notes.edit(event.target.value)} onBlur={() => { void notes.flush(); }}
      disabled={disabled} aria-describedby={notes.error ? `${id}-error` : undefined}
      placeholder="Jot down thoughts, formulas, reminders…" rows={8}
      className="w-full resize-y rounded-xl border border-[#e3dfd5] bg-[#faf9f5] px-3.5 py-2.5 text-sm leading-relaxed text-[#1c2321] placeholder-[#828c87] focus:border-[#0d5c4d] focus:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d5c4d] disabled:opacity-60" />
    {notes.error && <p id={`${id}-error`} role="alert" className="text-xs leading-relaxed text-amber-800">{notes.error}</p>}
    {notes.draftWarning && <p className="text-xs leading-relaxed text-amber-800">{notes.draftWarning}</p>}
    {notes.conflict && <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-[#1c2321]">
      <details><summary className="cursor-pointer font-semibold text-amber-900">Compare saved version</summary><pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words font-sans text-[#414a46]">{notes.conflict.notes || "(Empty note)"}</pre></details>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={notes.useSavedVersion} className="btn-tactile-white rounded-lg px-3 py-2 text-xs font-semibold text-[#1c2321] focus-visible:outline focus-visible:outline-[#0d5c4d]">Use saved version</button>
        <button type="button" onClick={() => { void notes.keepDraftAndSave(); }} className="btn-tactile-brand rounded-lg px-3 py-2 text-xs font-semibold text-white focus-visible:outline focus-visible:outline-[#0d5c4d]">Keep draft and save</button>
      </div>
    </div>}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <button type="button" disabled={disabled || notes.status === "saving" || notes.status === "saved" || notes.status === "conflict"} onClick={() => { void notes.flush(); }}
        className="btn-tactile-white rounded-lg px-3 py-2 text-xs font-semibold text-[#0d5c4d] focus-visible:outline focus-visible:outline-[#0d5c4d] disabled:opacity-40">{notes.status === "failed" ? "Retry save" : "Save now"}</button>
      {notes.status !== "saved" && <button type="button" onClick={copyDraft} className="rounded-lg px-2 py-2 text-xs font-medium text-[#525d58] underline underline-offset-4 hover:text-[#1c2321] focus-visible:outline focus-visible:outline-[#0d5c4d]">Download draft</button>}
    </div>
    <details className="text-xs text-[#646e69]" onToggle={event => { if (event.currentTarget.open && variants === null) void loadVersions(); }}>
      <summary className="cursor-pointer py-2 font-medium text-[#414a46] hover:text-[#1c2321]">Earlier note recovery</summary>
      {recoveryLoading && <p role="status" className="py-2">Checking preserved versions…</p>}
      {recoveryError && <p role="alert" className="py-2 text-amber-800">{recoveryError} <button type="button" onClick={() => { void loadVersions(); }} className="underline font-semibold">Retry</button></p>}
      {variants?.length === 0 && <p className="py-2">No earlier versions need recovery.</p>}
      {variants?.map(variant => <div key={variant.id} className="my-2 rounded-lg border border-[#e3dfd5] bg-[#faf9f5] p-3">
        <pre className="max-h-36 overflow-auto whitespace-pre-wrap break-words font-sans text-[#1c2321]">{variant.content}</pre>
        <button type="button" disabled={disabled || notes.status !== "saved"} onClick={() => notes.recoverVersion(variant.content)} className="mt-3 rounded-lg border border-[#0d5c4d]/25 bg-white px-3 py-2 font-medium text-[#0d5c4d] hover:bg-[#e6f2ef] disabled:opacity-40">Load as a draft</button>
        {notes.status !== "saved" && <p className="mt-2 text-[#646e69]">Save or resolve your current draft before loading another version.</p>}
      </div>)}
    </details>
  </div>;
}
