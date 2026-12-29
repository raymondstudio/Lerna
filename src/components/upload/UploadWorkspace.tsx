"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, ExternalLink, FileText, FileUp, FolderOpen, Loader2, Plus, RefreshCw, Search, Trash2, UploadCloud, Brain } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { DEFAULT_UPLOAD_SESSION_TITLE, getAcceptedUploadMimeTypes, isAllowedUploadMimeType } from "@/lib/uploads/constants";
import type { UploadedMaterialRecord } from "@/lib/uploads/types";
import type { StudySessionRecord } from "@/lib/study-sessions/types";

type SessionsApiResponse = {
  success: boolean;
  requestId: string;
  data?: {
    sessions: StudySessionRecord[];
  };
  error?: {
    code: string;
    message: string;
  };
};

type SessionCreateApiResponse = {
  success: boolean;
  requestId: string;
  data?: {
    session: StudySessionRecord;
  };
  error?: {
    code: string;
    message: string;
  };
};

type MaterialsApiResponse = {
  success: boolean;
  requestId: string;
  data?: {
    materials: UploadedMaterialRecord[];
    material?: UploadedMaterialRecord;
    signedUrl?: string;
  };
  error?: {
    code: string;
    message: string;
  };
};

type StorageRow = {
  id: string;
  user_id: string;
  session_id: string | null;
  file_name: string;
  file_type: string;
  storage_path: string;
  created_at: string;
  status?: UploadedMaterialRecord["status"];
  error_message?: string | null;
  processed_at?: string | null;
  chunk_count?: number;
  summary?: string | null;
  source_metadata?: Record<string, unknown> | null;
  deleted_at?: string | null;
};

function sortSessions(sessions: StudySessionRecord[]) {
  return [...sessions].sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime());
}

function sortMaterials(materials: UploadedMaterialRecord[]) {
  return [...materials].sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
}

function mapMaterialRow(row: StorageRow): UploadedMaterialRecord {
  return {
    id: row.id,
    userId: row.user_id,
    sessionId: row.session_id,
    fileName: row.file_name,
    fileType: row.file_type,
    storagePath: row.storage_path,
    createdAt: row.created_at,
    status: row.status ?? "uploaded",
    errorMessage: row.error_message ?? null,
    processedAt: row.processed_at ?? null,
    chunkCount: row.chunk_count ?? 0,
    summary: row.summary ?? null,
    sourceMetadata: row.source_metadata ?? {},
    deletedAt: row.deleted_at ?? null,
  };
}

function formatFileTypeLabel(fileType: string) {
  if (!fileType) {
    return "File";
  }

  if (fileType.startsWith("image/")) {
    return fileType.replace("image/", "Image ");
  }

  if (fileType === "application/pdf") {
    return "PDF";
  }

  if (fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return "DOCX";
  }

  if (fileType === "application/vnd.openxmlformats-officedocument.presentationml.presentation") {
    return "PPTX";
  }

  if (fileType === "text/plain") {
    return "Text";
  }

  return fileType;
}

function getStatusTone(status: UploadedMaterialRecord["status"]) {
  if (status === "ready") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "failed") {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (status === "processing") {
    return "border-[#0d5c4d]/25 bg-[#e6f2ef] text-[#0d5c4d]";
  }

  return "border-[#e3dfd5] bg-[#faf9f5] text-[#414a46]";
}

function getStatusIcon(status: UploadedMaterialRecord["status"]) {
  if (status === "ready") {
    return <CheckCircle2 className="h-3.5 w-3.5" />;
  }

  if (status === "failed") {
    return <AlertTriangle className="h-3.5 w-3.5" />;
  }

  if (status === "processing") {
    return <Loader2 className="h-3.5 w-3.5 animate-spin" />;
  }

  return <Clock3 className="h-3.5 w-3.5" />;
}

export function UploadWorkspace() {
  const { user } = useAuth();
  return <UploadWorkspaceContent key={user?.id ?? "signed-out"} />;
}

function UploadWorkspaceContent() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [sessions, setSessions] = useState<StudySessionRecord[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [materials, setMaterials] = useState<UploadedMaterialRecord[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(Boolean(ready && user));
  const [loadedSessionId, setLoadedSessionId] = useState<string | null>(null);
  const loadingMaterials = Boolean(activeSessionId && loadedSessionId !== activeSessionId);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeSession = useMemo(() => sessions.find((session) => session.id === activeSessionId) ?? null, [activeSessionId, sessions]);

  const filteredSessions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return sessions;
    }

    return sessions.filter((session) =>
      [session.title, session.topicCategory, session.lastMessage].some((value) => value.toLowerCase().includes(normalizedQuery))
    );
  }, [query, sessions]);

  const activeMaterials = useMemo(
    () => sortMaterials(materials.filter((material) => material.sessionId === activeSessionId)),
    [activeSessionId, materials]
  );

  useEffect(() => {
    if (!ready || !user) return;

    let isMounted = true;

    void (async () => {
      try {
        const response = await fetch("/api/study-sessions", { method: "GET" });
        const payload = (await response.json()) as SessionsApiResponse;

        if (!isMounted) {
          return;
        }

        if (!response.ok || !payload.success) {
          throw new Error(payload.error?.message || "Unable to load sessions.");
        }

        const nextSessions = sortSessions(payload.data?.sessions ?? []);
        setSessions(nextSessions);
        setActiveSessionId((current) => {
          if (current && nextSessions.some((session) => session.id === current)) {
            return current;
          }

          return nextSessions[0]?.id ?? null;
        });
      } catch (loadError) {
        if (!isMounted) {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : "Unable to load sessions.");
      } finally {
        if (isMounted) {
          setLoadingSessions(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [ready, user]);

  useEffect(() => {
    if (!ready || !user || !supabase || !activeSessionId) return;

    let isMounted = true;

    void (async () => {
      const response = await fetch(`/api/materials?sessionId=${encodeURIComponent(activeSessionId)}`);
      const payload = (await response.json()) as MaterialsApiResponse;

      if (!isMounted) {
        return;
      }

      if (!response.ok || !payload.success) {
        setError(payload.error?.message ?? "Unable to load uploads.");
        setLoadedSessionId(activeSessionId);
        return;
      }

      setMaterials(payload.data?.materials ?? []);
      setLoadedSessionId(activeSessionId);
    })();

    return () => {
      isMounted = false;
    };
  }, [activeSessionId, ready, supabase, user]);

  async function createSession(title = DEFAULT_UPLOAD_SESSION_TITLE) {
    const response = await fetch("/api/study-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, topicCategory: "Materials" }),
    });

    const payload = (await response.json()) as SessionCreateApiResponse;

    if (!response.ok || !payload.success || !payload.data?.session) {
      throw new Error(payload.error?.message || "Unable to create an upload session.");
    }

    setSessions((current) => sortSessions([payload.data!.session, ...current.filter((session) => session.id !== payload.data!.session.id)]));
    setActiveSessionId(payload.data.session.id);
    return payload.data.session;
  }

  async function ensureActiveSession(fileName: string) {
    if (activeSession) {
      return activeSession;
    }

    const baseName = fileName.replace(/\.[^.]+$/, "").trim();
    return createSession(baseName ? `Materials: ${baseName}` : DEFAULT_UPLOAD_SESSION_TITLE);
  }

  async function refreshMaterials(sessionId: string) {
    if (!supabase) {
      return;
    }

    const response = await fetch(`/api/materials?sessionId=${encodeURIComponent(sessionId)}`);
    const payload = (await response.json()) as MaterialsApiResponse;

    if (!response.ok || !payload.success) {
      throw new Error(payload.error?.message ?? "Unable to load uploads.");
    }

    setMaterials(payload.data?.materials ?? []);
  }

  async function handleFiles(fileList: FileList | File[]) {
    if (!supabase || !user) {
      setError("Supabase is not configured or the user is not available.");
      return;
    }

    const files = Array.from(fileList).filter((file) => isAllowedUploadMimeType(file.type));
    if (files.length === 0) {
      setError("Supported files: PDF, DOCX, PPTX, TXT, PNG, JPG, JPEG, and WEBP.");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const session = await ensureActiveSession(files[0].name);

      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        form.append("sessionId", session.id);
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Idempotency-Key": crypto.randomUUID() },
          body: form,
        });
        const payload = await response.json();
        if (!response.ok || !payload.success || !payload.data?.material) {
          // Failed processing still leaves a durable row that the library can display.
          await refreshMaterials(session.id);
          throw new Error(payload.error?.message || "Unable to upload and process the file.");
        }
        const insertedRow = payload.data.material as StorageRow;
        setMaterials((current) => sortMaterials([mapMaterialRow(insertedRow), ...current.filter((item) => item.id !== insertedRow.id)]));
      }

      await refreshMaterials(session.id);
      setSessions((current) =>
        sortSessions(
          current.map((item) =>
            item.id === session.id
              ? {
                  ...item,
                  updatedAt: new Date().toISOString(),
                }
              : item
          )
        )
      );
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload files.");
    } finally {
      setUploading(false);
    }
  }

  async function handleOpenMaterial(material: UploadedMaterialRecord) {
    const response = await fetch(`/api/materials/${material.id}/view`, { method: "POST" });
    const payload = (await response.json()) as MaterialsApiResponse;

    if (!response.ok || !payload.success || !payload.data?.signedUrl) {
      setError(payload.error?.message || "Unable to open the file.");
      return;
    }

    window.open(payload.data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleDeleteMaterial(material: UploadedMaterialRecord) {
    const response = await fetch(`/api/materials/${material.id}`, { method: "DELETE" });
    const payload = (await response.json()) as MaterialsApiResponse;

    if (!response.ok || !payload.success) {
      setError(payload.error?.message || "Unable to delete the file.");
      return;
    }

    setMaterials((current) => current.filter((item) => item.id !== material.id));
  }

  async function handleReprocessMaterial(material: UploadedMaterialRecord) {
    setMaterials((current) => current.map((item) => (item.id === material.id ? { ...item, status: "processing", errorMessage: null } : item)));

    const response = await fetch(`/api/materials/${material.id}/process`, { method: "POST" });
    const payload = (await response.json()) as MaterialsApiResponse;

    if (!response.ok || !payload.success) {
      setError(payload.error?.message || "Unable to reprocess the file.");
    }

    if (activeSessionId) {
      await refreshMaterials(activeSessionId);
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4 lg:flex-row">
      <aside className="card-3d hidden h-full min-h-0 w-[20rem] shrink-0 flex-col rounded-[2rem] border border-[#e3dfd5] bg-white p-4 lg:flex">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#0d5c4d]">My materials</p>
            <h2 className="mt-2 font-heading text-lg font-semibold text-[#1c2321]">Document library</h2>
          </div>
          <Button type="button" size="icon" variant="primary" onClick={() => createSession()} aria-label="New upload session">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-[1.25rem] border border-[#e3dfd5] bg-[#faf9f5] px-3 py-2">
          <Search className="h-4 w-4 text-[#646e69]" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sessions" className="border-0 bg-transparent px-0 text-sm text-[#1c2321] placeholder:text-[#828c87] focus-visible:ring-0" />
        </div>

        <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {loadingSessions ? (
            <div className="rounded-[1.25rem] border border-dashed border-[#e3dfd5] p-4 text-sm text-[#646e69]">Loading sessions...</div>
          ) : filteredSessions.length > 0 ? (
            filteredSessions.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => setActiveSessionId(session.id)}
                className={`w-full rounded-[1.5rem] border px-3 py-3 text-left transition-colors ${
                  session.id === activeSessionId ? "border-[#0d5c4d]/35 bg-[#e6f2ef]" : "border-[#e3dfd5] bg-[#faf9f5] hover:bg-[#efece6]"
                }`}
              >
                <p className="truncate text-sm font-medium text-[#1c2321]">{session.title}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#646e69]">{session.topicCategory}</p>
              </button>
            ))
          ) : (
            <div className="rounded-[1.25rem] border border-dashed border-[#e3dfd5] p-4 text-sm text-[#646e69]">No sessions yet. Create one to start uploading.</div>
          )}
        </div>
      </aside>

      <section className="card-3d flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-[2rem] border border-[#e3dfd5] bg-white p-4 sm:p-6">
        <div className="flex shrink-0 flex-col gap-4 border-b border-[#e3dfd5] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#0d5c4d]">My materials</p>
            <h1 className="mt-2 font-heading text-2xl font-semibold text-[#1c2321] sm:text-3xl">Teach Lerna from your study files</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#525d58]">
              Upload notes, slides, PDFs, documents, and images. Lerna extracts, chunks, embeds, and links them to your tutoring sessions.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#646e69]">
            <Clock3 className="h-4 w-4 text-[#0d5c4d]" />
            {activeSession ? `${activeMaterials.length} file${activeMaterials.length === 1 ? "" : "s"} in this session` : "No session selected"}
          </div>
        </div>

        {error ? <div className="rounded-[1.5rem] border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div> : null}

        <Card
          className={`border-dashed transition-colors ${dragging ? "border-[#0d5c4d] bg-[#e6f2ef]/60" : "border-[#d8d3c6] bg-[#faf9f5]"}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void handleFiles(event.dataTransfer.files);
          }}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#1c2321]">
              <UploadCloud className="h-5 w-5 text-[#0d5c4d]" />
              Drop files here
            </CardTitle>
            <CardDescription className="text-[#525d58]">
              PDF, DOCX, PPTX, TXT, PNG, JPG, JPEG, and WEBP files are stored privately, processed, and made searchable for tutoring.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-[2rem] border border-dashed border-[#d8d3c6] bg-white p-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#0d5c4d]/20 bg-[#e6f2ef] text-[#0d5c4d]">
                <FileUp className="h-7 w-7" />
              </div>
              <div className="max-w-xl space-y-2">
                <p className="text-base font-medium text-[#1c2321]">{activeSession ? activeSession.title : "Create or pick a session first"}</p>
                <p className="text-sm leading-6 text-[#525d58]">
                  Drag files in, or choose them manually. Lerna will process them into searchable learning chunks after upload.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button type="button" variant="primary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                  Select files
                </Button>
                <Button type="button" variant="outline" onClick={() => void createSession()} disabled={uploading}>
                  <Plus className="h-4 w-4" />
                  New session
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={getAcceptedUploadMimeTypes()}
                className="hidden"
                onChange={(event) => {
                  if (event.target.files) {
                    void handleFiles(event.target.files);
                    event.target.value = "";
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid min-h-0 gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <Card className="border-[#e3dfd5] bg-[#faf9f5]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#1c2321]">
                <FolderOpen className="h-5 w-5 text-[#0d5c4d]" />
                Session files
              </CardTitle>
              <CardDescription className="text-[#525d58]">Everything saved in the selected session appears here.</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingMaterials ? (
                <div className="rounded-[1.25rem] border border-dashed border-[#e3dfd5] p-4 text-sm text-[#646e69]">Loading uploads...</div>
              ) : activeMaterials.length > 0 ? (
                <div className="space-y-3">
                  {activeMaterials.map((material) => (
                    <div key={material.id} className="rounded-[1.5rem] border border-[#e3dfd5] bg-white p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0d5c4d]/20 bg-[#e6f2ef] text-[#0d5c4d]">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#1c2321]">{material.fileName}</p>
                              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[#646e69]">{formatFileTypeLabel(material.fileType)}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${getStatusTone(material.status)}`}>
                              {getStatusIcon(material.status)}
                              {material.status}
                            </span>
                            <span className="rounded-full border border-[#e3dfd5] bg-[#faf9f5] px-2.5 py-1 text-xs text-[#414a46]">
                              {material.chunkCount} chunk{material.chunkCount === 1 ? "" : "s"}
                            </span>
                            <span className="text-xs text-[#646e69]">Uploaded {new Date(material.createdAt).toLocaleString()}</span>
                          </div>
                          {material.summary ? <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#525d58]">{material.summary}</p> : null}
                          {material.errorMessage ? <p className="mt-3 text-sm leading-6 text-red-700">{material.errorMessage}</p> : null}
                        </div>
                        <div className="flex shrink-0 flex-wrap justify-end gap-2">
                          <Button type="button" variant="ghost" size="icon" onClick={() => void handleOpenMaterial(material)} aria-label={`Open ${material.fileName}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" onClick={() => void handleReprocessMaterial(material)} aria-label={`Reprocess ${material.fileName}`}>
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" onClick={() => void handleDeleteMaterial(material)} aria-label={`Delete ${material.fileName}`} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[1.25rem] border border-dashed border-[#e3dfd5] p-4 text-sm text-[#646e69]">
                  No uploads in this session yet. Add a file and it will be stored here across devices.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-[#e3dfd5] bg-[#faf9f5]">
            <CardHeader>
              <CardTitle className="text-[#1c2321]">Current session</CardTitle>
              <CardDescription className="text-[#525d58]">Files are linked to the same study session record that chat uses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[#414a46]">
              <div className="rounded-[1.25rem] border border-[#e3dfd5] bg-white p-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[#646e69]">Session</p>
                <p className="mt-2 text-base font-medium text-[#1c2321]">{activeSession?.title ?? "No session selected"}</p>
                <p className="mt-2 text-sm text-[#525d58]">{activeSession?.topicCategory ?? "Select or create a session to begin."}</p>
                {activeSession && (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => router.push(`/chat?sessionId=${activeSession.id}`)}
                    className="w-full mt-4 rounded-xl flex items-center justify-center gap-2"
                  >
                    <Brain className="h-4 w-4" />
                    Continue Learning
                  </Button>
                )}
              </div>
              <div className="rounded-[1.25rem] border border-[#e3dfd5] bg-white p-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[#646e69]">Storage path</p>
                <p className="mt-2 break-all text-sm text-[#414a46]">{activeMaterials[0]?.storagePath ?? "A storage path will appear after the first upload."}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
