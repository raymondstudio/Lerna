"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDown,
  BookOpen,
  FileText,
  FolderOpen,
  MessageSquare,
  Mic,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import { ChatInput } from "./ChatInput";
import { ChatMessage as ChatMessageComponent } from "./ChatMessage";
import { TypingIndicator } from "./TypingIndicator";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import { useAuth } from "@/hooks/use-auth";
import type { ChatMessage } from "@/lib/chat/types";
import type { ChatReferenceSelection } from "@/lib/chat/references";
import type { StudySessionRecord } from "@/lib/study-sessions/types";
import type { UploadedMaterialRecord } from "@/lib/uploads/types";
import { useDashboard } from "@/context/dashboard-context";
import { useSessionDetails, sessionQueryKey } from "@/hooks/use-study-sessions";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

type ApiErrorResponse = {
  code: string;
  message: string;
};

type ChatApiResponse = {
  success: boolean;
  requestId: string;
  data?: {
    message: ChatMessage;
    session?: StudySessionRecord;
  };
  error?: ApiErrorResponse;
};

const STARTER_CARDS = [
  {
    prompt: "Explain photosynthesis like I'm 12",
    subtitle: "Step-by-step concept clarity",
    tone: "books" as const,
  },
  {
    prompt: "Compare mitosis and meiosis",
    subtitle: "Clear visual comparison",
    tone: "notes" as const,
  },
  {
    prompt: "Make me a 7-day study plan for algebra",
    subtitle: "Structured daily revision",
    tone: "books" as const,
  },
  {
    prompt: "Help me practice Spanish vocabulary",
    subtitle: "Active recall check",
    tone: "notes" as const,
  },
];

const FOLLOW_UP_SUGGESTIONS = [
  "Break this down step by step",
  "Quiz me on this concept",
  "Give me a real-world example",
];

function toChatMessage(message: StudySessionRecord["messages"][number]): ChatMessage {
  return {
    id: message.id,
    role: message.role,
    content: message.content,
    timestamp: new Date(message.createdAt).getTime(),
    sources: message.sources ?? [],
    ...(message.responseCacheId ? { responseCacheId: message.responseCacheId } : {}),
  };
}

function sessionToMessages(session: StudySessionRecord | null | undefined): ChatMessage[] {
  if (!session || session.messages.length === 0) {
    return [];
  }
  return session.messages.map(toChatMessage);
}

export function StudyWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramSessionId = searchParams.get("session");
  const queryClient = useQueryClient();
  const { user, ready, loading: authLoading } = useAuth();
  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    loadingSessions,
    createSession,
    upsertSession,
    appendMessage,
  } = useDashboard();

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatReference, setChatReference] = useState<ChatReferenceSelection | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [modeTab, setModeTab] = useState<"chat" | "voice">("chat");
  const [sourcesDrawerOpen, setSourcesDrawerOpen] = useState(false);
  const [listeningVoice, setListeningVoice] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const materialsCache = useRef<Record<string, UploadedMaterialRecord[]>>({});
  const [activeSessionMaterials, setActiveSessionMaterials] = useState<UploadedMaterialRecord[]>([]);

  const [optimisticSession, setOptimisticSession] = useState<StudySessionRecord | null>(null);
  const currentSessionId = paramSessionId ?? optimisticSession?.id ?? null;
  const initialSyncRef = useRef(false);

  useEffect(() => {
    if (!ready || authLoading) return;

    if (paramSessionId) {
      if (activeSessionId !== paramSessionId) {
        setActiveSessionId(paramSessionId);
      }
      initialSyncRef.current = true;
      if (optimisticSession && paramSessionId === optimisticSession.id) {
        queueMicrotask(() => {
          setOptimisticSession(null);
        });
      }
    } else {
      if (!initialSyncRef.current) {
        if (sessions.length > 0) {
          router.replace(`/chat?session=${sessions[0].id}`);
        }
        initialSyncRef.current = true;
      } else {
        if (activeSessionId !== null && !optimisticSession) {
          setActiveSessionId(null);
        }
      }
    }
  }, [ready, authLoading, paramSessionId, activeSessionId, sessions, setActiveSessionId, router, optimisticSession]);

  const {
    data: fetchedSession,
    isLoading: sessionQueryLoading,
    isFetching: sessionQueryFetching,
  } = useSessionDetails(currentSessionId);

  useEffect(() => {
    if (fetchedSession && fetchedSession.messages && fetchedSession.messages.length > 0) {
      upsertSession(fetchedSession);
    }
  }, [fetchedSession, upsertSession]);

  const activeSession = useMemo(() => {
    if (optimisticSession && (!currentSessionId || currentSessionId === optimisticSession.id)) {
      return optimisticSession;
    }
    if (!currentSessionId) return null;
    const contextSession = sessions.find((s) => s.id === currentSessionId);

    if (fetchedSession && fetchedSession.id === currentSessionId && fetchedSession.messages.length > 0) {
      if (contextSession && contextSession.messages.length > fetchedSession.messages.length) {
        return contextSession;
      }
      return fetchedSession;
    }

    if (contextSession && contextSession.messages.length > 0) {
      return contextSession;
    }

    if (fetchedSession && fetchedSession.id === currentSessionId) {
      return fetchedSession;
    }

    return contextSession ?? null;
  }, [currentSessionId, fetchedSession, sessions, optimisticSession]);

  const activeMessages = useMemo(() => sessionToMessages(activeSession), [activeSession]);
  const hasMessages = activeMessages.length > 0;
  const isExistingSession = Boolean(currentSessionId && !currentSessionId.startsWith("temp-"));

  const isSessionLoading = Boolean(
    isExistingSession &&
    !hasMessages &&
    (sessionQueryLoading || sessionQueryFetching || loadingSessions)
  );

  const refreshMaterials = useCallback(async (sessionId: string) => {
    try {
      const response = await fetch(`/api/materials?sessionId=${encodeURIComponent(sessionId)}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const payload = await response.json();
      if (response.ok && payload.success && payload.data?.materials) {
        materialsCache.current[sessionId] = payload.data.materials;
        setActiveSessionMaterials(payload.data.materials);
      }
    } catch (err) {
      console.error("Failed to refresh materials for session", err);
    }
  }, []);

  const handleDeleteMaterial = useCallback(async (materialId: string) => {
    if (!activeSessionId) return;
    try {
      const response = await fetch(`/api/materials/${materialId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setActiveSessionMaterials((prev) => {
          const updated = prev.filter((m) => m.id !== materialId);
          if (activeSessionId) materialsCache.current[activeSessionId] = updated;
          return updated;
        });
      } else {
        const payload = await response.json();
        throw new Error(payload.error?.message || "Failed to delete document");
      }
    } catch (err) {
      console.error("Failed to delete document", err);
      setError(err instanceof Error ? err.message : "Failed to delete document");
    }
  }, [activeSessionId]);

  useEffect(() => {
    if (!ready || !user || !activeSessionId) {
      queueMicrotask(() => {
        setActiveSessionMaterials([]);
      });
      return;
    }

    queueMicrotask(() => {
      if (materialsCache.current[activeSessionId]) {
        setActiveSessionMaterials(materialsCache.current[activeSessionId]);
      } else {
        setActiveSessionMaterials([]);
      }
    });

    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch(`/api/materials?sessionId=${encodeURIComponent(activeSessionId)}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        const payload = await response.json();
        if (cancelled) return;
        if (response.ok && payload.success && payload.data?.materials) {
          materialsCache.current[activeSessionId] = payload.data.materials;
          setActiveSessionMaterials(payload.data.materials);
        }
      } catch (err) {
        console.error("Failed to load materials for session", err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, user, activeSessionId]);

  const scrollToBottom = (behavior: "smooth" | "auto" = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  };

  const handleTranscriptScroll = () => {
    const container = transcriptRef.current;
    if (!container) return;
    const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    setIsNearBottom(distanceFromBottom < 96);
  };

  const lastMessageCount = useRef(activeMessages.length);
  const lastActiveSessionId = useRef(activeSessionId);

  useEffect(() => {
    const sessionChanged = activeSessionId !== lastActiveSessionId.current;
    const newMessages = activeMessages.length > lastMessageCount.current;

    lastActiveSessionId.current = activeSessionId;
    lastMessageCount.current = activeMessages.length;

    if (sessionChanged) {
      scrollToBottom("auto");
    } else if (sending || (newMessages && isNearBottom)) {
      scrollToBottom("smooth");
    }
  }, [activeMessages.length, sending, activeSessionId, isNearBottom]);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending || loadingSessions || authLoading || !ready) return;

    setError(null);
    setSending(true);
    setModeTab("chat");

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };

    let sessionForRequest = activeSession;

    if (!sessionForRequest || sessionForRequest.id.startsWith("temp-")) {
      const tempId = `temp-${Date.now()}`;
      const tempSession: StudySessionRecord = {
        id: tempId,
        title: trimmed.slice(0, 40),
        topicCategory: "General",
        lastMessage: trimmed,
        messages: [
          {
            id: userMessage.id,
            role: "user",
            content: trimmed,
            createdAt: new Date(userMessage.timestamp).toISOString(),
            sources: [],
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setOptimisticSession(tempSession);
    } else {
      appendMessage(sessionForRequest.id, userMessage);
    }

    setIsNearBottom(true);

    try {
      if (!sessionForRequest || sessionForRequest.id.startsWith("temp-")) {
        sessionForRequest = await createSession(trimmed);
        setActiveSessionId(sessionForRequest.id);
        appendMessage(sessionForRequest.id, userMessage);
        router.replace(`/chat?session=${sessionForRequest.id}`);
        setOptimisticSession(null);
      }

      const optimisticMessages = [...(sessionForRequest?.messages ?? []), userMessage];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionForRequest.id,
          messages: optimisticMessages,
          ...(chatReference?.courseId ? { courseId: chatReference.courseId } : {}),
          ...(chatReference?.materialId ? { materialId: chatReference.materialId } : {}),
        }),
      });

      const payload = (await response.json()) as ChatApiResponse;

      if (!response.ok || !payload.success) {
        throw new Error(payload.error?.message || "Failed to get a response from the tutor.");
      }

      if (payload.data?.session) {
        upsertSession(payload.data.session);
        queryClient.setQueryData(sessionQueryKey(payload.data.session.id), payload.data.session);
      } else if (payload.data?.message) {
        appendMessage(sessionForRequest.id, payload.data.message);
        queryClient.invalidateQueries({ queryKey: sessionQueryKey(sessionForRequest.id) });
      }
    } catch (sendError) {
      const message = sendError instanceof Error ? sendError.message : "Network error. Please try again.";
      setError(message);

      if (sessionForRequest?.id && !sessionForRequest.id.startsWith("temp-")) {
        appendMessage(sessionForRequest.id, {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: `I couldn't process your request: ${message}. Please try again.`,
          timestamp: Date.now(),
        });
      }
    } finally {
      setSending(false);
      setOptimisticSession(null);
    }
  }

  async function handleUpload(file: File) {
    if (loadingSessions || authLoading || !ready) return;

    setError(null);
    setIsUploading(true);

    try {
      let sessionForRequest = activeSession;
      let isNewSession = false;
      if (!sessionForRequest || sessionForRequest.id.startsWith("temp-")) {
        sessionForRequest = await createSession("Uploaded a document for analysis");
        isNewSession = true;
        setActiveSessionId(sessionForRequest.id);
        router.replace(`/chat?session=${sessionForRequest.id}`);
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("sessionId", sessionForRequest.id);

      const uploadingMsg: ChatMessage = {
        id: `sys-${Date.now()}`,
        role: "assistant",
        content: `*Analyzing your document: ${file.name}…*`,
        timestamp: Date.now(),
      };
      appendMessage(sessionForRequest.id, uploadingMsg);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload.error || "Failed to upload document");
      }

      await refreshMaterials(sessionForRequest.id);

      const successMsg: ChatMessage = {
        id: `sys-${Date.now() + 1}`,
        role: "assistant",
        content: `I've successfully analyzed **${file.name}**! You can now ask me questions about it.`,
        timestamp: Date.now(),
      };
      appendMessage(sessionForRequest.id, successMsg);

      if (isNewSession) {
        router.replace(`/chat?session=${sessionForRequest.id}`);
      }
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : "Failed to upload file.";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  }

  const handleNewChat = () => {
    setActiveSessionId(null);
    setOptimisticSession(null);
    setSourcesDrawerOpen(false);
    router.push("/chat");
  };

  const handleVoiceDictation = () => {
    if (typeof window === "undefined") return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError("Voice dictation is not supported in this browser. Type your question in Chat instead.");
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setListeningVoice(true);
    setError(null);

    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        setModeTab("chat");
        void handleSend(spoken);
      }
    };
    recognition.onerror = () => {
      setListeningVoice(false);
      setError("Could not capture audio. Please check microphone permissions or type in Chat.");
    };
    recognition.onend = () => setListeningVoice(false);
    recognition.start();
  };

  const composer = (
    <ChatInput
      onSend={handleSend}
      onUpload={handleUpload}
      isUploading={isUploading}
      disabled={sending || isSessionLoading || authLoading || !ready}
      onReferenceChange={setChatReference}
      materials={activeSessionMaterials}
      onDeleteMaterial={handleDeleteMaterial}
      onSwitchToVoice={() => setModeTab("voice")}
    />
  );

  const isEmptyState = !isSessionLoading && !hasMessages && !isExistingSession;
  const sessionTitle = activeSession?.title || "New chat";

  return (
    <div
      className={cn(
        "relative flex h-full w-full min-w-0 flex-1 flex-col overflow-hidden transition-colors",
        isEmptyState
          ? "bg-[linear-gradient(180deg,#FAF9F5_0%,#FAF9F5_52%,#EEEAF9_100%)]"
          : "bg-[#FAF9F5]"
      )}
    >
      {/* Top Workspace Header matching attached reference screenshots */}
      <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 border-b border-[#e8e5dd]/80 bg-[#FAF9F5]/85 backdrop-blur-md">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-semibold text-[#141413]">
            {sessionTitle}
          </p>
        </div>

        {/* Centered Chat / Voice Pill Switcher */}
        <div
          role="tablist"
          aria-label="Study mode"
          className="flex items-center rounded-full border border-[#e2dfd7] bg-[#eeece6] p-0.5 shadow-inner"
        >
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === "chat"}
            onClick={() => setModeTab("chat")}
            className={cn(
              "rounded-full px-4 py-1 text-xs font-semibold transition-all cursor-pointer",
              modeTab === "chat"
                ? "bg-white text-[#141413] shadow-sm"
                : "text-[#5c5b57] hover:text-[#141413]"
            )}
          >
            Chat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === "voice"}
            onClick={() => setModeTab("voice")}
            className={cn(
              "rounded-full px-4 py-1 text-xs font-semibold transition-all cursor-pointer",
              modeTab === "voice"
                ? "bg-white text-[#141413] shadow-sm"
                : "text-[#5c5b57] hover:text-[#141413]"
            )}
          >
            Voice
          </button>
        </div>

        {/* Top-Right Quick Controls */}
        <div className="flex flex-1 items-center justify-end gap-2">
          {(hasMessages || isExistingSession) && (
            <button
              type="button"
              onClick={handleNewChat}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#dcd8ce] bg-white px-3 py-1.5 text-xs font-medium text-[#141413] shadow-sm transition-colors hover:bg-[#f7f6f2]"
            >
              <Plus className="h-3.5 w-3.5 text-[#0d5c4d]" />
              <span>New chat</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSourcesDrawerOpen((prev) => !prev)}
            aria-label="Toggle session files"
            aria-expanded={sourcesDrawerOpen}
            className={cn(
              "relative inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
              sourcesDrawerOpen || activeSessionMaterials.length > 0
                ? "border-[#cfe5dd] bg-[#eaf4f1] text-[#0d5c4d]"
                : "border-[#e2dfd7] bg-white text-[#5c5b57] hover:text-[#141413]"
            )}
          >
            <FolderOpen className="h-4 w-4" />
            {activeSessionMaterials.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0d5c4d] px-1 text-[9px] font-bold text-white">
                {activeSessionMaterials.length}
              </span>
            )}
          </button>

          {(hasMessages || isExistingSession) && (
            <button
              type="button"
              onClick={handleNewChat}
              aria-label="Close current chat"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e2dfd7] bg-white text-[#5c5b57] transition-colors hover:bg-[#f7f6f2] hover:text-[#141413]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Floating Session Materials Popover */}
        {sourcesDrawerOpen && (
          <div className="absolute right-4 top-14 z-30 w-72 rounded-2xl border border-[#e2dfd7] bg-white p-4 shadow-[0_20px_50px_-15px_rgba(20,20,19,0.18)] animate-popover-blur">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#efece6]">
              <span className="text-xs font-semibold text-[#141413]">Session Sources</span>
              <Link href="/materials" className="text-[11px] font-medium text-[#0d5c4d] hover:underline">
                Manage library
              </Link>
            </div>
            {activeSessionMaterials.length === 0 ? (
              <p className="py-4 text-xs text-[#73716b]">
                No PDFs uploaded in this session yet. Click the + button in the message box below to attach notes.
              </p>
            ) : (
              <ul className="mt-2.5 max-h-56 space-y-1.5 overflow-y-auto">
                {activeSessionMaterials.map((mat) => (
                  <li
                    key={mat.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#faf9f5] px-2.5 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-[#0d5c4d]" />
                      <span className="truncate font-medium text-[#141413]">{mat.fileName}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteMaterial(mat.id)}
                      aria-label={`Remove ${mat.fileName}`}
                      className="text-[#8c8a82] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>

      {error && (
        <div className="absolute left-1/2 top-16 z-30 w-full max-w-md -translate-x-1/2 px-4" role="alert">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-lg">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {modeTab === "voice" ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <LernaMascot size="xl" mood="celebrate" showStatusDot />
          <h2 className="mt-6 font-editorial text-3xl font-normal text-[#141413]">
            Speak with Lerna
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5c5b57]">
            Ask a question out loud using your microphone and Lerna will transcribe and answer inside your study session.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleVoiceDictation}
              disabled={listeningVoice}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white btn-tactile-brand"
            >
              <Mic className={cn("h-4 w-4", listeningVoice && "animate-pulse")} />
              <span>{listeningVoice ? "Listening…" : "Tap to speak"}</span>
            </button>
            <button
              type="button"
              onClick={() => setModeTab("chat")}
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#141413] btn-tactile-white"
            >
              <MessageSquare className="h-4 w-4 text-[#0d5c4d]" />
              <span>Return to Chat</span>
            </button>
          </div>
        </div>
      ) : isSessionLoading ? (
        <div
          className="flex min-h-0 flex-1 flex-col px-4 pb-8 pt-10 md:px-8"
          aria-label="Loading conversation"
          role="status"
        >
          <div className="mx-auto flex w-full max-w-3xl animate-pulse flex-col gap-6 motion-reduce:animate-none">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 shrink-0 rounded-full bg-[#e5e2da]" />
              <div className="flex-1 space-y-2 rounded-2xl bg-white p-4">
                <div className="h-4 w-1/4 rounded bg-[#efece6]" />
                <div className="h-4 w-5/6 rounded bg-[#f4f2ec]" />
                <div className="h-4 w-2/3 rounded bg-[#f4f2ec]" />
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4">
              <div className="h-8 w-8 shrink-0 rounded-full bg-[#e5e2da]" />
              <div className="flex-1 space-y-2 rounded-2xl bg-white p-4">
                <div className="h-4 w-1/5 rounded bg-[#efece6]" />
                <div className="h-4 w-3/4 rounded bg-[#f4f2ec]" />
              </div>
            </div>
          </div>
        </div>
      ) : hasMessages || isExistingSession ? (
        <>
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-6 md:px-8 md:pt-8"
            ref={transcriptRef}
            onScroll={handleTranscriptScroll}
            aria-busy={sending}
          >
            <div className="mx-auto flex max-w-3xl flex-col gap-5">
              {activeMessages.map((message, idx) => {
                const isLastAssistant =
                  idx === activeMessages.length - 1 && message.role === "assistant" && !sending;
                return (
                  <ChatMessageComponent
                    key={message.id}
                    message={message}
                    onRetry={(text) => handleSend(text)}
                    followUpSuggestions={isLastAssistant ? FOLLOW_UP_SUGGESTIONS : undefined}
                    onSelectSuggestion={(text) => void handleSend(text)}
                  />
                );
              })}

              {activeMessages.length === 0 && !sending && (
                <div className="flex flex-col items-center justify-center py-20 text-center text-sm text-[#5c5b57]">
                  <LernaMascot size="lg" mood="friendly" />
                  <p className="mt-4 font-semibold text-[#141413]">No messages in this conversation yet.</p>
                  <p className="mt-1 text-xs text-[#73716b]">
                    Send a message below or attach study notes to start.
                  </p>
                </div>
              )}

              {sending && (
                <div className="flex justify-start" role="status" aria-label="Lerna is responding">
                  <TypingIndicator />
                </div>
              )}
              <div ref={messagesEndRef} className="h-2" />
            </div>
          </div>

          <div className="relative z-10 shrink-0 bg-gradient-to-t from-[#FAF9F5] via-[#FAF9F5]/95 to-transparent px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 md:pb-4">
            <div className="relative mx-auto max-w-3xl">
              {!isNearBottom && (
                <div className="absolute -top-11 left-1/2 z-20 -translate-x-1/2">
                  <button
                    type="button"
                    onClick={() => scrollToBottom("smooth")}
                    aria-label="Scroll to latest messages"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#dcd8ce] bg-white text-[#141413] shadow-md transition-all hover:scale-105 active:scale-95"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              )}
              {composer}
              <p className="mt-2 text-center text-[11px] text-[#73716b]">
                Lerna is AI and can make mistakes. Double-check critical formulas and citations.
              </p>
            </div>
          </div>
        </>
      ) : (
        /* Empty New-Chat Stage matching Image 2 (2x2 Starter Cards + Gentle Atmospheric Wash + Emerald Composer) */
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 md:px-8">
          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-between pb-[max(1rem,env(safe-area-inset-bottom))] pt-8 md:pt-12">
            <div className="my-auto flex flex-col items-center py-6">
              <div className="mb-6 flex items-center gap-2.5">
                <LernaMascot size="md" showStatusDot mood="study" />
                <span className="rounded-full border border-[#e2dfd7] bg-white/90 px-3 py-1 text-xs font-medium text-[#5c5b57] shadow-sm">
                  Ready to help you study
                </span>
              </div>

              <h1 className="sr-only">Where should we begin?</h1>

              {/* 2x2 Floating Starter Prompt Cards (Image 2 Layout) */}
              <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
                {STARTER_CARDS.map((card, idx) => (
                  <button
                    key={card.prompt}
                    type="button"
                    onClick={() => void handleSend(card.prompt)}
                    className={cn(
                      "group rounded-2xl border border-[#eae7df] bg-white p-5 text-left shadow-[0_12px_28px_-12px_rgba(20,20,19,0.12)] transition-all duration-200 hover:-translate-y-1 hover:rotate-0 hover:border-[#0d5c4d]/35 hover:shadow-[0_16px_34px_-12px_rgba(13,92,77,0.16)] cursor-pointer",
                      idx % 2 === 0 ? "sm:-rotate-[0.8deg]" : "sm:rotate-[0.8deg]"
                    )}
                  >
                    <div
                      className={cn(
                        "mb-3.5 inline-flex h-9 w-9 items-center justify-center rounded-xl border",
                        card.tone === "books"
                          ? "border-[#cfe5dd] bg-[#eaf4f1] text-[#0d5c4d]"
                          : "border-[#f3de6d] bg-[#fef7d1] text-[#9a6b00]"
                      )}
                    >
                      {card.tone === "books" ? (
                        <BookOpen className="h-4.5 w-4.5" />
                      ) : (
                        <Sparkles className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <p className="font-display text-[15px] font-semibold leading-snug text-[#141413] group-hover:text-[#0d5c4d] transition-colors">
                      {card.prompt}
                    </p>
                    <p className="mt-1 text-xs text-[#73716b]">{card.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full pt-4">
              <p className="mb-3 text-center text-xs text-[#5c5b57]">
                To answer your questions, Lerna grounds responses in your uploaded notes privately inside your workspace.{" "}
                <Link href="/privacy-policy" className="font-medium text-[#141413] underline underline-offset-4">
                  See privacy details
                </Link>
              </p>

              {composer}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
