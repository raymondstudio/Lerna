"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, FileText, Loader2, Mic, Paperclip, Plus, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ChatReference, ChatReferenceSelection } from "@/lib/chat/references";
import type { UploadedMaterialRecord } from "@/lib/uploads/types";
import { MentionPopover } from "./MentionPopover";
import { cn } from "@/lib/utils";

type ChatReferencesApiResponse = {
  success: boolean;
  data?: { references: ChatReference[] };
  error?: { message?: string };
};

type ChatInputProps = {
  onSend: (text: string) => void;
  onUpload?: (file: File) => void;
  disabled?: boolean;
  isUploading?: boolean;
  onReferenceChange?: (selection: ChatReferenceSelection | null) => void;
  materials?: UploadedMaterialRecord[];
  onDeleteMaterial?: (id: string) => void;
  onSwitchToVoice?: () => void;
};

function referenceToken(reference: ChatReference) {
  if (reference.kind === "course") return `@${reference.code || reference.title}`;
  return `@“${reference.title}”`;
}

export function ChatInput({
  onSend,
  onUpload,
  disabled,
  isUploading,
  onReferenceChange,
  materials = [],
  onDeleteMaterial,
  onSwitchToVoice,
}: ChatInputProps) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const [references, setReferences] = useState<ChatReference[]>([]);
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentionPopover, setShowMentionPopover] = useState(false);
  const [mentionStart, setMentionStart] = useState(-1);
  const [activeMention, setActiveMention] = useState<ChatReference | null>(null);
  const [referencesLoading, setReferencesLoading] = useState(false);
  const [referencesError, setReferencesError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [retryKey, setRetryKey] = useState(0);

  const dismissMentionPopover = useCallback(() => {
    setShowMentionPopover(false);
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    if (!showMentionPopover) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ query: mentionQuery });
        const response = await fetch(`/api/chat/references?${params}`, { signal: controller.signal });
        const payload = (await response.json()) as ChatReferencesApiResponse;
        if (!response.ok || !payload.success) {
          throw new Error(payload.error?.message || "Learning materials could not be loaded.");
        }
        setReferences(payload.data?.references ?? []);
        setActiveIndex(0);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("[chat-input] Reference search failed", error);
          setReferences([]);
          setReferencesError("Learning materials could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) setReferencesLoading(false);
      }
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [mentionQuery, retryKey, showMentionPopover]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
  }, [text]);

  function detectMention(value: string, cursorPos: number) {
    const textBeforeCursor = value.slice(0, cursorPos);
    const atIndex = textBeforeCursor.lastIndexOf("@");

    if (atIndex === -1) {
      dismissMentionPopover();
      return;
    }

    const charBeforeAt = atIndex > 0 ? textBeforeCursor[atIndex - 1] : " ";
    const query = textBeforeCursor.slice(atIndex + 1);
    const isAtWordStart = /\s/.test(charBeforeAt) || atIndex === 0;

    if (!isAtWordStart || query.includes("\n")) {
      dismissMentionPopover();
      return;
    }

    setMentionStart(atIndex);
    setReferencesLoading(true);
    setReferencesError(null);
    setMentionQuery(query);
    setActiveIndex(0);
    setShowMentionPopover(true);
  }

  function handleTextChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const newValue = event.target.value;
    setText(newValue);
    detectMention(newValue, event.target.selectionStart ?? newValue.length);
  }

  const openSourcesPicker = () => {
    const cursorPos = textareaRef.current?.selectionStart ?? text.length;
    const prefix = text.length > 0 && !/\s$/.test(text.slice(0, cursorPos)) ? " @" : "@";
    const next = text.slice(0, cursorPos) + prefix + text.slice(cursorPos);
    const atIndex = cursorPos + prefix.length - 1;
    setText(next);
    setMentionStart(atIndex);
    setReferencesLoading(true);
    setReferencesError(null);
    setMentionQuery("");
    setActiveIndex(0);
    setShowMentionPopover(true);
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleMentionSelect = useCallback(
    (reference: ChatReference) => {
      if (mentionStart === -1) return;

      const before = text.slice(0, mentionStart);
      const after = text.slice(mentionStart + 1 + mentionQuery.length);
      const replacement = `${referenceToken(reference)} `;
      const newText = before + replacement + after;

      setText(newText);
      dismissMentionPopover();
      setMentionQuery("");
      setMentionStart(-1);
      setActiveMention(reference);
      onReferenceChange?.(
        reference.kind === "course" ? { courseId: reference.id } : { materialId: reference.id },
      );

      window.requestAnimationFrame(() => {
        textareaRef.current?.focus();
        const newCursor = before.length + replacement.length;
        textareaRef.current?.setSelectionRange(newCursor, newCursor);
      });
    },
    [dismissMentionPopover, mentionQuery.length, mentionStart, onReferenceChange, text]
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (showMentionPopover) {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissMentionPopover();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((current) => (references.length > 0 ? (current + 1) % references.length : 0));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((current) =>
          references.length > 0 ? (current - 1 + references.length) % references.length : 0
        );
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const selected = referencesLoading ? undefined : references[activeIndex];
        if (selected) handleMentionSelect(selected);
        return;
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  function handleBlur() {
    if (!showMentionPopover) return;
    window.requestAnimationFrame(() => {
      const activeElement = document.activeElement;
      if (activeElement instanceof Element && activeElement.closest("#chat-reference-popover")) return;
      dismissMentionPopover();
    });
  }

  function removeMention() {
    if (activeMention) {
      const token = referenceToken(activeMention);
      setText((current) => current.replace(`${token} `, "").replace(token, ""));
    }
    setActiveMention(null);
    onReferenceChange?.(null);
    textareaRef.current?.focus();
  }

  function submit() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
    setActiveMention(null);
    onReferenceChange?.(null);
    dismissMentionPopover();
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file && onUpload) onUpload(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const activeOption = references[activeIndex];
  const activeOptionId = activeOption
    ? `chat-reference-option-${activeOption.kind}-${activeOption.id}`
    : undefined;

  return (
    <div ref={composerRef} className="relative flex min-w-0 w-full flex-col" data-chat-composer>
      <MentionPopover
        references={references}
        onSelect={handleMentionSelect}
        onDismiss={dismissMentionPopover}
        onRetry={() => {
          setReferencesLoading(true);
          setReferencesError(null);
          setRetryKey((current) => current + 1);
        }}
        isOpen={showMentionPopover}
        query={mentionQuery}
        isLoading={referencesLoading}
        error={referencesError}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
        anchorRef={composerRef}
      />

      {materials.length > 0 && (
        <div className="mb-2 flex max-h-[7.5rem] min-w-0 flex-wrap gap-2 overflow-y-auto overflow-x-hidden overscroll-contain px-1">
          {materials.map((material) => {
            const isProcessing = material.status === "processing" || material.status === "uploaded";
            const isFailed = material.status === "failed";

            return (
              <div
                key={material.id}
                className="flex min-w-0 max-w-full items-center gap-2 rounded-full border border-[#e2dfd7] bg-white px-3 py-1 text-xs text-[#141413] shadow-sm"
              >
                {isProcessing ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#0d5c4d] motion-reduce:animate-none" aria-hidden="true" />
                ) : (
                  <FileText className="h-3.5 w-3.5 shrink-0 text-[#0d5c4d]" aria-hidden="true" />
                )}
                <span className="min-w-0 max-w-[min(15rem,60vw)] truncate font-medium" title={material.fileName}>
                  {material.fileName}
                </span>
                {isProcessing && <span className="shrink-0 text-[10px] text-[#0d5c4d]">Analyzing</span>}
                {isFailed && <span className="shrink-0 text-[10px] text-rose-600">Failed</span>}
                {onDeleteMaterial && (
                  <button
                    type="button"
                    onClick={() => onDeleteMaterial(material.id)}
                    disabled={disabled}
                    aria-label={`Remove ${material.fileName}`}
                    className="-mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#73716b] transition-colors hover:bg-[#f4f2ec] hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30 disabled:pointer-events-none disabled:opacity-50"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Emerald-Outlined Elevated White Composer Box matching attached screenshot */}
      <div className="flex min-w-0 w-full flex-col rounded-[22px] border-[1.5px] border-[#0d5c4d] bg-white px-4 pt-3 pb-2.5 shadow-[0_12px_30px_-14px_rgba(13,92,77,0.22)] transition-shadow focus-within:shadow-[0_14px_34px_-12px_rgba(13,92,77,0.28)]">
        <textarea
          ref={textareaRef}
          name="chat-message"
          value={text}
          onChange={handleTextChange}
          placeholder="Ask Lerna about your course… (type @ for sources)"
          aria-label="Message Lerna"
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="dialog"
          aria-expanded={showMentionPopover}
          aria-controls={showMentionPopover ? "chat-reference-popover" : undefined}
          aria-activedescendant={showMentionPopover ? activeOptionId : undefined}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          disabled={disabled}
          rows={2}
          className="min-h-[42px] min-w-0 w-full resize-none overflow-y-auto bg-transparent text-sm leading-6 text-[#141413] placeholder:text-[#73716b] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />

        {/* Bottom Composer Toolbar (Sources + Upload + Scoped Pill + Send / Voice) */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="application/pdf"
              aria-label="Choose a PDF to upload"
            />

            <button
              type="button"
              onClick={openSourcesPicker}
              disabled={disabled}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#f1efe9] px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-[#e5e2da] disabled:opacity-50 cursor-pointer"
            >
              <Paperclip className="h-3.5 w-3.5 text-[#5c5b57]" aria-hidden="true" />
              <span>Sources</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload attachment"
              disabled={disabled || isUploading}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#5c5b57] transition-colors hover:bg-[#f1efe9] hover:text-[#141413] disabled:opacity-50 cursor-pointer",
                isUploading && "text-[#0d5c4d]"
              )}
              title="Upload PDF"
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <span className="hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#73716b]">
              <Sparkles className="h-3 w-3 text-[#0d5c4d]" />
              <span>Guided</span>
            </span>

            {activeMention && (
              <div className="flex min-w-0 max-w-[200px] items-center gap-1.5 rounded-full border border-[#cfe5dd] bg-[#eaf4f1] py-0.5 pl-2.5 pr-1 text-xs text-[#0d5c4d]">
                {activeMention.kind === "course" ? (
                  <BookOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : (
                  <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span className="min-w-0 truncate font-semibold" title={activeMention.title}>
                  {activeMention.kind === "course"
                    ? activeMention.code || activeMention.title
                    : activeMention.title}
                </span>
                <span className="shrink-0 text-[10px] text-[#0d5c4d]/80">Scoped</span>
                <button
                  type="button"
                  onClick={removeMention}
                  aria-label="Remove material scope"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#0d5c4d]/70 hover:bg-[#0d5c4d]/10 hover:text-[#0d5c4d]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onSwitchToVoice && !text.trim() && (
              <button
                type="button"
                onClick={onSwitchToVoice}
                aria-label="Switch to voice mode"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5c5b57] transition-colors hover:bg-[#f1efe9] hover:text-[#0d5c4d]"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <Button
              type="button"
              onClick={submit}
              disabled={disabled || !text.trim()}
              variant="brand"
              size="icon"
              pill
              aria-label="Send message"
              className={cn(
                "h-9 w-9 rounded-full",
                !text.trim() && "opacity-45"
              )}
            >
              <ArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
