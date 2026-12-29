"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  RotateCw,
  Pencil,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Clipboard,
  ClipboardCheck,
  FileText,
} from "lucide-react";

import Link from "next/link";
import type { ChatMessage as MsgType } from "@/lib/chat/types";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import { cn } from "@/lib/utils";

function safeMessageContent(value: unknown) {
  return typeof value === "string" ? value : "";
}

function safeTimestamp(value: unknown) {
  const timestamp = typeof value === "number" ? value : Date.parse(String(value ?? ""));
  return Number.isFinite(timestamp) ? timestamp : Date.now();
}

function formatRelativeTime(timestamp: number) {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 86400000);
  return `${days}d ago`;
}

function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code: ", err);
    }
  };

  return (
    <div className="relative my-3 overflow-hidden rounded-xl border border-[#e2dfd7] bg-[#faf9f5]">
      <div className="flex items-center justify-between border-b border-[#e8e5dd] bg-[#f4f2ec] px-4 py-1.5 font-mono text-xs text-[#5c5b57]">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c5b57]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded px-2 py-0.5 text-[11px] hover:bg-white hover:text-[#141413] transition-colors"
        >
          {copied ? (
            <>
              <ClipboardCheck className="h-3.5 w-3.5 text-[#0d5c4d]" />
              <span className="font-medium text-[#0d5c4d]">Copied</span>
            </>
          ) : (
            <>
              <Clipboard className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#141413] scrollbar-thin">
        <code className={language ? `language-${language}` : ""}>{value}</code>
      </div>
    </div>
  );
}

export function ChatMessage({
  message,
  onRetry,
  onEdit,
  followUpSuggestions,
  onSelectSuggestion,
}: {
  message?: MsgType | null;
  onRetry?: (text: string) => void;
  onEdit?: (text: string) => void;
  followUpSuggestions?: string[];
  onSelectSuggestion?: (text: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [feedback, setFeedback] = useState<-1 | 1 | null>(null);
  const [feedbackSaving, setFeedbackSaving] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const responseCacheId =
    typeof message?.responseCacheId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(message.responseCacheId)
      ? message.responseCacheId
      : undefined;
  const safeMessage = {
    id: typeof message?.id === "string" ? message.id : "unknown-message",
    role: message?.role === "assistant" ? "assistant" : "user",
    content: safeMessageContent(message?.content),
    timestamp: safeTimestamp(message?.timestamp),
    sources: Array.isArray(message?.sources) ? message.sources : [],
    ...(responseCacheId ? { responseCacheId } : {}),
  } satisfies MsgType;

  const isUser = safeMessage.role === "user";

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(safeMessage.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy message:", err);
    }
  };

  const submitCacheFeedback = async (rating: -1 | 1) => {
    if (!safeMessage.responseCacheId || feedbackSaving) return;
    setFeedbackSaving(true);
    setFeedbackError(null);
    try {
      const response = await fetch("/api/response-cache/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cacheId: safeMessage.responseCacheId, rating }),
      });
      if (!response.ok) throw new Error("Feedback could not be saved.");
      setFeedback(rating);
    } catch {
      setFeedbackError("Feedback could not be saved. Try again.");
    } finally {
      setFeedbackSaving(false);
    }
  };

  // USER MESSAGE: Right-aligned dark emerald-charcoal pill matching attached reference
  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="group my-1 flex w-full flex-col items-end"
      >
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#16302B] px-4 py-2.5 text-white shadow-sm sm:max-w-[75%]">
          <div className="whitespace-pre-wrap break-words text-sm leading-relaxed md:text-[15px]">
            {safeMessage.content || "(empty message)"}
          </div>
        </div>

        <div className="mt-1.5 flex items-center gap-2 px-1 text-[#73716b] opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <span className="mr-0.5 select-none text-[11px]">{formatRelativeTime(safeMessage.timestamp)}</span>
          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry(safeMessage.content)}
              title="Retry from here"
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#73716b] hover:bg-[#efece6] hover:text-[#141413] transition-colors"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(safeMessage.content)}
              title="Edit message"
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#73716b] hover:bg-[#efece6] hover:text-[#141413] transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyMessage}
            title={copied ? "Copied" : "Copy text"}
            className="flex h-6 w-6 items-center justify-center rounded-md text-[#73716b] hover:bg-[#efece6] hover:text-[#141413] transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#0d5c4d]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </motion.div>
    );
  }

  // ASSISTANT MESSAGE: Mascot avatar + crisp elevated white rounded card matching attached reference
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="group my-2 flex w-full items-start gap-3"
    >
      <div className="mt-1 hidden shrink-0 sm:block">
        <LernaMascot size="sm" mood="friendly" />
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div className="rounded-2xl border border-[#e6e3da] bg-white px-5 py-4 text-sm leading-relaxed text-[#141413] shadow-[0_6px_22px_-8px_rgba(20,20,19,0.08)] md:text-[15px]">
          {safeMessage.content ? (
            <div className="markdown-content break-words max-w-none text-[#141413]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath]}
                rehypePlugins={[rehypeHighlight, rehypeKatex]}
                components={{
                  p: ({ children }) => <p className="mb-3.5 last:mb-0 leading-relaxed text-[#252422]">{children}</p>,
                  h1: ({ children }) => <h1 className="mb-3 mt-5 font-editorial text-xl font-normal text-[#141413] first:mt-0">{children}</h1>,
                  h2: ({ children }) => <h2 className="mb-2.5 mt-4 font-editorial text-lg font-normal text-[#141413] first:mt-0">{children}</h2>,
                  h3: ({ children }) => <h3 className="mb-2 mt-3.5 font-display text-base font-semibold text-[#141413] first:mt-0">{children}</h3>,
                  ul: ({ children }) => <ul className="mb-3.5 ml-5 list-disc space-y-1.5 text-[#252422]">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-3.5 ml-5 list-decimal space-y-1.5 text-[#252422]">{children}</ol>,
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  strong: ({ children }) => <strong className="font-semibold text-[#141413]">{children}</strong>,
                  blockquote: ({ children }) => (
                    <blockquote className="my-3 rounded-r-xl border-l-2 border-[#0d5c4d] bg-[#eaf4f1]/60 py-1.5 pl-3.5 italic text-[#454440]">
                      {children}
                    </blockquote>
                  ),
                  a: ({ children, href }) => (
                    <a
                      href={href ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#0d5c4d] underline decoration-[#0d5c4d]/40 underline-offset-4 hover:text-[#09453a]"
                    >
                      {children}
                    </a>
                  ),
                  code: ({
                    node: _node,
                    inline: _inline,
                    className,
                    children,
                    ...props
                  }: React.ComponentPropsWithoutRef<"code"> & { node?: unknown; inline?: boolean }) => {
                    const match = /language-(\w+)/.exec(className || "");
                    const lang = match ? match[1] : "";
                    const content = String(children).replace(/\n$/, "");
                    const isInline = !match;

                    if (isInline) {
                      return (
                        <code
                          className="rounded-md bg-[#eaf4f1] px-1.5 py-0.5 font-mono text-xs font-medium text-[#0d5c4d]"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    }

                    return <CodeBlock language={lang} value={content} />;
                  },
                  pre: ({ children }) => <>{children}</>,
                }}
              >
                {safeMessage.content}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="italic text-[#8c8a82]">Thinking…</div>
          )}

          {safeMessage.sources && safeMessage.sources.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[#efece6] pt-3">
              {safeMessage.sources.map((source, idx) => (
                <Link
                  key={idx}
                  href={source.documentId ? `/materials/${source.documentId}` : "/materials"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#cfe5dd] bg-[#eaf4f1] px-3 py-1 text-[11px] font-medium text-[#0d5c4d] transition-colors hover:bg-[#d8ede6]"
                >
                  <FileText className="h-3 w-3 shrink-0" />
                  {source.documentName || "Material source"}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Sage-tinted quick-reply suggestion chips matching Image 1 */}
        {followUpSuggestions && followUpSuggestions.length > 0 && onSelectSuggestion && (
          <div className="flex flex-wrap gap-2">
            {followUpSuggestions.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSelectSuggestion(chip)}
                className="rounded-xl bg-[#eaf2ef] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#141413] transition-colors hover:bg-[#dcebe6] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Action Icon Row */}
        <div className="flex items-center gap-1.5 text-[#73716b] opacity-80 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={handleCopyMessage}
            title={copied ? "Copied" : "Copy response"}
            className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#efece6] hover:text-[#141413] transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#0d5c4d]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry(safeMessage.content)}
              title="Retry response"
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[#efece6] hover:text-[#141413] transition-colors"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          )}
          {safeMessage.responseCacheId ? (
            <>
              <button
                type="button"
                onClick={() => void submitCacheFeedback(1)}
                disabled={feedbackSaving}
                aria-label="Mark cached answer helpful"
                aria-pressed={feedback === 1}
                title="Helpful"
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg transition-colors disabled:opacity-50",
                  feedback === 1 ? "bg-[#eaf4f1] text-[#0d5c4d]" : "hover:bg-[#efece6] hover:text-[#141413]"
                )}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void submitCacheFeedback(-1)}
                disabled={feedbackSaving}
                aria-label="Mark cached answer not helpful"
                aria-pressed={feedback === -1}
                title="Not helpful"
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg transition-colors disabled:opacity-50",
                  feedback === -1 ? "bg-rose-50 text-rose-600" : "hover:bg-[#efece6] hover:text-[#141413]"
                )}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
              {feedbackError && (
                <span role="status" className="text-xs text-rose-600">
                  {feedbackError}
                </span>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => setLiked(!liked)}
              title={liked ? "Helpful" : "Good response"}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                liked ? "bg-[#eaf4f1] text-[#0d5c4d]" : "hover:bg-[#efece6] hover:text-[#141413]"
              )}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
