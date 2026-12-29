"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  ArrowLeft,
  Share2,
  Sparkles,
  Send,
  Loader2,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { ShareModal } from "@/components/assignments/ShareModal";
import { MathMarkdown } from "@/components/assignments/MathMarkdown";
import type {
  AssignmentRecord,
  AssignmentMessageRecord,
} from "@/lib/repositories/assignments";

export default function AssignmentWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [assignment, setAssignment] = useState<AssignmentRecord | null>(null);
  const [messages, setMessages] = useState<AssignmentMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingFollowUp, setSendingFollowUp] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [followUpText, setFollowUpText] = useState("");
  const [showQuestions, setShowQuestions] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        setLoading(true);
        const res = await fetch(`/api/assignments/${id}`);
        const data = await res.json();
        if (active && res.ok && data.success) {
          setAssignment(data.assignment);
          setMessages(data.messages || []);
        } else if (active) {
          setError(data.error?.message || "Failed to load assignment.");
        }
      } catch {
        if (active) setError("Network error loading assignment.");
      } finally {
        if (active) setLoading(false);
      }
    }
    if (id) loadData();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sendingFollowUp]);

  const handleSendFollowUp = async (textToSend?: string) => {
    const text = (textToSend || followUpText).trim();
    if (!text || sendingFollowUp) return;

    try {
      setSendingFollowUp(true);
      setFollowUpText("");

      const tempUserMsg: AssignmentMessageRecord = {
        id: "temp-optimistic-message",
        assignmentId: id,
        userId: "current",
        role: "user",
        content: text,
        metadata: {},
        createdAt: "",
      };
      setMessages((prev) => [...prev, tempUserMsg]);

      const res = await fetch(`/api/assignments/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to send follow-up.");
      }

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        data.userMessage,
        data.replyMessage,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error sending message.");
    } finally {
      setSendingFollowUp(false);
    }
  };

  const handleSwitchModeAndRegenerate = async (newMode: "answer" | "explain") => {
    if (!assignment || regenerating) return;
    try {
      setRegenerating(true);
      setError(null);

      const res = await fetch(`/api/assignments/${id}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: newMode }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to regenerate solutions.");
      }

      setAssignment(data.assignment);
      if (data.solutionMessage) {
        setMessages((prev) => [...prev, data.solutionMessage]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error switching mode.");
    } finally {
      setRegenerating(false);
    }
  };

  const handleRetryProcessing = async () => {
    if (!assignment || regenerating) return;
    try {
      setRegenerating(true);
      setError(null);
      const res = await fetch(`/api/assignments/${id}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: assignment.mode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Processing retry failed.");
      }
      setAssignment(data.assignment);
      if (data.solutionMessage) {
        setMessages((prev) => [...prev, data.solutionMessage]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed.");
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full bg-[#faf9f5] flex flex-col items-center justify-center text-[#525d58] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#0d5c4d]" />
        <p className="text-sm">Opening assignment workspace...</p>
      </div>
    );
  }

  if (error && !assignment) {
    return (
      <div className="h-full bg-[#faf9f5] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-600" />
        <h2 className="font-heading text-xl font-bold text-[#1c2321]">Assignment Unavailable</h2>
        <p className="text-sm text-[#525d58] max-w-md">{error}</p>
        <Link
          href="/assignments"
          className="btn-tactile-brand px-5 py-2.5 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          Back to Assignments
        </Link>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#faf9f5] text-[#1c2321] overflow-hidden">
      {/* ── Top Workspace Bar ──────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-[#e3dfd5] bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/assignments"
            className="p-2 rounded-xl text-[#525d58] hover:text-[#1c2321] hover:bg-[#efece6] transition-colors shrink-0"
            title="Back to assignments"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#e6f2ef] text-[#0d5c4d] border border-[#0d5c4d]/20">
                {assignment?.courses?.code || "GENERAL"}
              </span>

              {assignment?.status === "completed" && (
                <span className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Solved</span>
                </span>
              )}
              {assignment?.status === "processing" && (
                <span className="flex items-center gap-1 text-[11px] text-[#0d5c4d] font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Solving...</span>
                </span>
              )}
            </div>

            <h1 className="text-sm sm:text-base font-semibold text-[#1c2321] truncate mt-0.5">
              {assignment?.title}
            </h1>
          </div>
        </div>

        {/* Right Actions: Mode Switch & Share */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Mode Switcher */}
          <div className="hidden sm:flex items-center bg-[#faf9f5] p-1 rounded-xl border border-[#e3dfd5] text-xs">
            <button
              onClick={() => assignment?.mode !== "answer" && handleSwitchModeAndRegenerate("answer")}
              disabled={regenerating}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                assignment?.mode === "answer"
                  ? "bg-[#0d5c4d] text-white font-semibold shadow-sm"
                  : "text-[#525d58] hover:text-[#1c2321]"
              }`}
            >
              Answer Mode
            </button>
            <button
              onClick={() => assignment?.mode !== "explain" && handleSwitchModeAndRegenerate("explain")}
              disabled={regenerating}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                assignment?.mode === "explain"
                  ? "bg-[#0d5c4d] text-white font-semibold shadow-sm"
                  : "text-[#525d58] hover:text-[#1c2321]"
              }`}
            >
              Explain Mode
            </button>
          </div>

          <button
            onClick={() => setShareModalOpen(true)}
            className="btn-tactile-white flex items-center gap-1.5 px-3 py-1.5 text-[#1c2321] rounded-xl text-xs font-medium transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-[#0d5c4d]" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </header>

      {/* ── Extracted Questions Collapsible Drawer ─────────────────── */}
      {assignment?.extractedQuestions && assignment.extractedQuestions.length > 0 && (
        <div className="border-b border-[#e3dfd5] bg-[#f7f6f2] px-4 sm:px-6 py-2.5 shrink-0">
          <button
            onClick={() => setShowQuestions(!showQuestions)}
            className="flex items-center justify-between w-full text-xs text-[#525d58] hover:text-[#1c2321] transition-colors"
          >
            <span className="flex items-center gap-2 font-medium">
              <FileText className="w-3.5 h-3.5 text-[#0d5c4d]" />
              <span>Extracted Questions ({assignment.extractedQuestions.length})</span>
            </span>
            {showQuestions ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showQuestions && (
            <div className="mt-3 pt-3 border-t border-[#e3dfd5] space-y-2 max-h-56 overflow-y-auto pr-2 scrollbar-thin">
              {assignment.extractedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#e3dfd5] bg-white p-3 text-xs text-[#1c2321]"
                >
                  <span className="font-semibold text-[#0d5c4d] block mb-1">
                    Question {q.id}
                  </span>
                  <p className="line-clamp-2 leading-relaxed">{q.question}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Main Conversation Stream ───────────────────────────────── */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-4xl w-full mx-auto space-y-6">
        {assignment?.status === "failed" && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-red-900">Solution Generation Incomplete</h4>
                <p className="text-xs text-red-700 mt-0.5">
                  The AI solver encountered a temporary issue while processing your assignment.
                </p>
              </div>
            </div>
            <button
              onClick={handleRetryProcessing}
              disabled={regenerating}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors shrink-0"
            >
              <RotateCw className={`w-3.5 h-3.5 ${regenerating ? "animate-spin" : ""}`} />
              <span>Retry Solution</span>
            </button>
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === "user";
          return (
            <div
              key={message.id}
              className={`flex gap-3 sm:gap-4 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center shrink-0 text-[#0d5c4d] mt-1">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div
                className={`rounded-2xl p-5 sm:p-6 max-w-3xl leading-relaxed text-sm ${
                  isUser
                    ? "bg-[#16302B] text-white rounded-br-sm shadow-sm"
                    : "card-3d bg-white border border-[#e3dfd5] text-[#1c2321] rounded-bl-sm w-full"
                }`}
              >
                {!isUser ? (
                  <MathMarkdown content={message.content} />
                ) : (
                  <p className="whitespace-pre-wrap font-medium">{message.content}</p>
                )}
              </div>
            </div>
          );
        })}

        {sendingFollowUp && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-[#e6f2ef] border border-[#0d5c4d]/20 flex items-center justify-center shrink-0 text-[#0d5c4d]">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="rounded-2xl p-4 bg-white border border-[#e3dfd5] text-xs text-[#646e69] flex items-center gap-2 shadow-sm">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0d5c4d]" />
              <span>Thinking and formulating response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* ── Follow-Up Input Footer ─────────────────────────────────── */}
      <footer className="border-t border-[#e3dfd5] bg-white p-4 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendFollowUp();
          }}
          className="max-w-4xl mx-auto flex items-center gap-2.5"
        >
          <input
            type="text"
            value={followUpText}
            onChange={(e) => setFollowUpText(e.target.value)}
            placeholder="Ask a clarifying question or request deeper explanation on any step..."
            disabled={sendingFollowUp || assignment?.status === "processing"}
            className="flex-1 bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#1c2321] placeholder:text-[#828c87] focus:outline-none focus:border-[#0d5c4d] focus:bg-white transition-colors disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={sendingFollowUp || !followUpText.trim() || assignment?.status === "processing"}
            className="btn-tactile-brand p-2.5 rounded-xl text-white transition-colors disabled:opacity-50 shrink-0"
            title="Send follow-up"
          >
            {sendingFollowUp ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </footer>

      {/* ── Share Modal ───────────────────────────────────────────── */}
      {shareModalOpen && assignment && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          assignmentId={assignment.id}
          assignmentTitle={assignment.title}
          initialIsPublic={assignment.isPublic}
          shareToken={assignment.shareToken}
          onVisibilityChange={(pub) => {
            setAssignment((prev) => (prev ? { ...prev, isPublic: pub } : null));
          }}
        />
      )}
    </div>
  );
}
