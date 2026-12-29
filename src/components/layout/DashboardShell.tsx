"use client";

import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Brain,
  BookOpen,
  Timer,
  GraduationCap,
  FileText,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Plus,
  Search,
  Settings,
  Loader2,
  Swords,
  BookMarked,
  FolderOpen,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import { ConversationActions } from "@/components/chat/ConversationActions";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { useAuth } from "@/hooks/use-auth";
import { useDashboard } from "@/context/dashboard-context";
import type { StudySessionRecord } from "@/lib/study-sessions/types";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut, profile } = useAuth();

  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    loadingSessions,
    sidebarOpen,
    setSidebarOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    deleteSession,
    settingsOpen,
    openSettings,
    closeSettings,
    settingsTab,
  } = useDashboard();

  const [searchQuery, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState<StudySessionRecord[]>([]);
  const [searchingSessions, setSearchingSessions] = useState(false);
  const [sessionSearchError, setSessionSearchError] = useState<string | null>(null);
  const setSearchQuery = (value: string) => {
    setSearchValue(value);
    if (!value.trim()) {
      setSearchResults([]);
      setSearchingSessions(false);
      setSessionSearchError(null);
    }
  };
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deletingSession, setDeletingSession] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const mobileDrawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("settings") || pathname === "/account") {
        openSettings(params.get("tab") || "account");
      }
    }
  }, [pathname, openSettings]);

  const filteredSessions = useMemo(() => {
    const norm = searchQuery.trim().toLowerCase();
    if (!norm) return sessions;
    return searchResults;
  }, [searchQuery, searchResults, sessions]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setSearchingSessions(true);
      setSessionSearchError(null);
      try {
        const params = new URLSearchParams({ summary: "true", limit: "30", query });
        const response = await fetch(`/api/study-sessions?${params}`, { signal: controller.signal });
        const payload = (await response.json()) as {
          success?: boolean;
          data?: { sessions?: StudySessionRecord[] };
          error?: { message?: string };
        };
        if (!response.ok || !payload.success) {
          throw new Error(payload.error?.message || "Conversations could not be searched.");
        }
        setSearchResults(payload.data?.sessions ?? []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSearchResults([]);
          setSessionSearchError(error instanceof Error ? error.message : "Conversations could not be searched.");
        }
      } finally {
        if (!controller.signal.aborted) setSearchingSessions(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [searchQuery]);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      mobileDrawerRef.current?.querySelector<HTMLElement>("button, a, input")?.focus();
    });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileSidebarOpen(false);
        return;
      }
      if (event.key === "Tab" && mobileDrawerRef.current) {
        const focusable = Array.from(
          mobileDrawerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [mobileSidebarOpen, setMobileSidebarOpen]);

  const navItems = [
    { name: "Chat Tutor", href: "/chat", icon: Brain },
    { name: "Courses Hub", href: "/courses", icon: BookOpen },
    { name: "Study Guides", href: "/course-materials", icon: BookMarked },
    { name: "Assignments", href: "/assignments", icon: FileText },
    { name: "Study Session", href: "/study", icon: Timer },
    { name: "AI Quizzes", href: "/quiz", icon: GraduationCap },
    { name: "Quiz Arena", href: "/arena", icon: Swords },
    { name: "Materials", href: "/materials", icon: FolderOpen },
  ];

  const handleNewChatClick = () => {
    setActiveSessionId(null);
    router.push("/chat");
    if (window.innerWidth < 768) setMobileSidebarOpen(false);
  };

  const handleSessionClick = (id: string) => {
    setActiveSessionId(id);
    router.push(`/chat?session=${id}`);
    if (window.innerWidth < 768) setMobileSidebarOpen(false);
  };

  const handleDeleteRequest = (id: string, title: string) => {
    setDeleteError(null);
    setDeleteTarget({ id, title: title || "Untitled conversation" });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || deletingSession) return;
    const deletingActiveSession = deleteTarget.id === activeSessionId;
    setDeletingSession(true);
    setDeleteError(null);

    try {
      await deleteSession(deleteTarget.id);
      setSearchResults((current) => current.filter((session) => session.id !== deleteTarget.id));
      setDeleteTarget(null);
      if (deletingActiveSession) router.replace("/chat");
      if (window.innerWidth < 768) setMobileSidebarOpen(false);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Unable to delete this conversation.");
    } finally {
      setDeletingSession(false);
    }
  };

  const showSessionListLoading = loadingSessions && sessions.length === 0;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#ffffff] text-[#141413] border-r border-[#e5e2da]/70 md:bg-transparent md:border-r-0">
      {/* Compact Brand + Assistant Header matching reference */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <Link prefetch={true} href="/" className="flex items-center gap-2.5 min-w-0">
          <LernaMascot size="sm" showStatusDot mood="study" />
          <div className="min-w-0">
            <div className="font-script text-[22px] leading-none text-[#0d5c4d]">Lerna</div>
            <div className="text-[11px] font-medium text-[#5c5b57]">Study assistant</div>
          </div>
        </Link>

        <Button
          onClick={() => {
            if (window.innerWidth < 768) setMobileSidebarOpen(false);
            else setSidebarOpen(false);
          }}
          variant="ghost"
          size="icon-sm"
          aria-label="Close sidebar"
          className="h-8 w-8 rounded-lg text-[#5c5b57] hover:bg-[#e5e2da]/60 hover:text-[#141413] shrink-0"
        >
          <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {/* Prominent Emerald Pill New Chat Button (matching attached screenshot) */}
      <div className="px-3.5 pb-3">
        <button
          type="button"
          onClick={handleNewChatClick}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white btn-tactile-brand transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New chat</span>
        </button>
      </div>

      {/* Search Chats Pill */}
      <div className="px-3.5 pb-3 shrink-0">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8c8a82]" />
          <Input
            type="text"
            name="conversation-search"
            aria-label="Search conversations"
            autoComplete="off"
            placeholder="Search chats…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 rounded-full border-[#e2dfd7] bg-[#f4f2ec]/80 pl-8 pr-3 text-xs text-[#141413] placeholder:text-[#8c8a82] focus-visible:bg-white"
          />
        </div>
      </div>

      {/* Workspace Navigation + Chats */}
      <div className="sidebar-scrollbar flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 space-y-4">
        <nav aria-label="Workspace navigation" className="space-y-0.5">
          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#73716b]">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/chat" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                prefetch={true}
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (window.innerWidth < 768) setMobileSidebarOpen(false);
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[13px] transition-all",
                  isActive
                    ? "bg-white font-semibold text-[#141413] shadow-[0_2px_8px_-3px_rgba(20,20,19,0.12)] ring-1 ring-[#e2dfd7]"
                    : "text-[#5c5b57] hover:bg-white/60 hover:text-[#141413]"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors",
                    isActive
                      ? "bg-[#0d5c4d] text-white"
                      : "bg-[#e5e2da]/60 text-[#5c5b57]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Chats List */}
        <div className="border-t border-dashed border-[#dad6cb] pt-3 pb-2">
          <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#73716b]">
            Chats
          </div>

          <div className="space-y-0.5">
            {showSessionListLoading || searchingSessions ? (
              <div className="flex items-center gap-2 px-2.5 py-2.5 text-xs text-[#73716b]" role="status">
                <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                {searchingSessions ? "Searching…" : "Loading…"}
              </div>
            ) : sessionSearchError ? (
              <div className="px-2.5 py-2 text-xs text-amber-700" role="alert">
                {sessionSearchError}
              </div>
            ) : filteredSessions.length > 0 ? (
              filteredSessions.map((session) => {
                const isSelected = session.id === activeSessionId && pathname === "/chat";
                return (
                  <div
                    key={session.id}
                    className={cn(
                      "group/conversation flex min-w-0 items-center gap-1 rounded-xl transition-colors",
                      isSelected
                        ? "bg-white shadow-[0_2px_8px_-3px_rgba(20,20,19,0.1)] ring-1 ring-[#e2dfd7]"
                        : "hover:bg-white/60"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSessionClick(session.id)}
                      title={session.title || "Untitled conversation"}
                      className="block min-w-0 flex-1 rounded-xl px-2.5 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30"
                    >
                      <span
                        className={cn(
                          "block truncate text-[13px] leading-snug",
                          isSelected ? "font-semibold text-[#141413]" : "font-medium text-[#3b3a36]"
                        )}
                      >
                        {session.title || "Untitled conversation"}
                      </span>
                      {session.lastMessage && (
                        <span className="mt-0.5 block truncate text-[11px] text-[#8c8a82]">
                          {session.lastMessage}
                        </span>
                      )}
                    </button>
                    <ConversationActions
                      conversationId={session.id}
                      conversationTitle={session.title || "Untitled conversation"}
                      onRequestDelete={handleDeleteRequest}
                    />
                  </div>
                );
              })
            ) : (
              <div className="px-2.5 py-2 text-xs italic text-[#8c8a82]">No chat history yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="mt-auto border-t border-[#e2dfd7]/80 p-3 space-y-1">
        <button
          type="button"
          onClick={() => {
            if (window.innerWidth < 768) setMobileSidebarOpen(false);
            openSettings();
          }}
          className={cn(
            "flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium transition-colors",
            settingsOpen
              ? "bg-white font-semibold text-[#0d5c4d] ring-1 ring-[#e2dfd7]"
              : "text-[#5c5b57] hover:bg-white/70 hover:text-[#141413]"
          )}
        >
          <Settings className="h-4 w-4 text-[#0d5c4d]" />
          <span>Settings</span>
        </button>
        <button
          type="button"
          className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-[#5c5b57] transition-colors hover:bg-rose-50 hover:text-rose-700"
          onClick={async () => {
            await signOut();
            router.push("/");
          }}
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-dashboard-shell
      className="flex h-[100dvh] w-full overflow-hidden bg-[#eeece6] font-sans text-[#141413]"
    >
      <a
        href="#dashboard-main-content"
        className="sr-only z-[60] rounded-full bg-[#0d5c4d] px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d90a]"
      >
        Skip to main content
      </a>

      {/* Desktop Warm Stone Sidebar Rail */}
      <aside
        className={cn(
          "hidden md:flex shrink-0 flex-col bg-[#eeece6] transition-[width] duration-300 ease-in-out motion-reduce:transition-none",
          sidebarOpen ? "w-[264px]" : "w-0 overflow-hidden"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Re-open Sidebar Button when collapsed */}
      {!sidebarOpen && (
        <div className="hidden md:block absolute left-5 top-5 z-40">
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="h-9 w-9 rounded-xl shadow-md"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            className="absolute inset-0 bg-[#141413]/28 backdrop-blur-sm transition-opacity motion-reduce:transition-none"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation"
            className="relative flex h-full w-[min(18.5rem,85vw)] flex-col bg-white shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Elevated Rounded Inset Workspace Canvas */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#faf9f5] md:my-2.5 md:mr-2.5 md:rounded-[22px] md:surface-inset-sheet">
        {profile && !profile.onboarding_completed && (
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#efe3a8] bg-[#fef9e2] px-4 py-2 text-xs text-[#454440]">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#d97706] animate-pulse" />
              You are browsing in preview mode. Personalize your study companion to unlock tailored quizzes and explanations.
            </span>
            <Button
              onClick={() => router.push("/onboarding")}
              variant="brand"
              size="xs"
              pill
              className="shrink-0"
            >
              Set Up Now
            </Button>
          </div>
        )}

        {/* Mobile Header */}
        <div
          data-chat-mobile-header
          className="z-10 flex shrink-0 items-center justify-between border-b border-[#e5e2da] bg-white px-3 py-2.5 md:hidden"
        >
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <LernaLogo href="/" size="sm" />
          <div className="w-8" />
        </div>

        <main id="dashboard-main-content" tabIndex={-1} className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <motion.div
            key={pathname}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            className="flex h-full w-full flex-col min-h-0"
          >
            {children}
          </motion.div>
        </main>
      </div>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deletingSession) setDeleteTarget(null);
        }}
        title="Delete conversation?"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="break-words text-sm font-semibold text-[#141413]">{deleteTarget?.title}</p>
            <p className="text-sm leading-6 text-[#5c5b57]">
              This conversation and its messages will be removed from your history. Uploaded materials will remain in your library.
            </p>
          </div>
          {deleteError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {deleteError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" pill onClick={() => setDeleteTarget(null)} disabled={deletingSession}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" pill onClick={handleDeleteConfirm} disabled={deletingSession}>
              {deletingSession && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
              {deletingSession ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </div>
      </Modal>

      <SettingsModal isOpen={settingsOpen} onClose={closeSettings} initialTab={settingsTab} />
    </div>
  );
}
