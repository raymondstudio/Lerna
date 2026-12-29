"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type MegaMenuId = "features" | "suite" | "workflow";

interface MegaMenuConfig {
  id: MegaMenuId;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  capabilitiesLabel: string;
  capabilities: {
    title: string;
    description: string;
    href: string;
  }[];
  featured: {
    eyebrow: string;
    title: string;
    description: string;
    href: string;
    image: string;
    imageAlt: string;
  };
}

const MEGA_MENUS: MegaMenuConfig[] = [
  {
    id: "features",
    label: "Features",
    eyebrow: "AI Study Platform",
    title: "Explore Lerna AI",
    description:
      "Turn lecture notes, slides, and past exam papers into cited answers, structured guides, and active practice.",
    ctaLabel: "Explore workspace",
    ctaHref: "/chat",
    capabilitiesLabel: "Core Capabilities",
    capabilities: [
      {
        title: "Cited AI Tutor",
        description: "Chat grounded in your files with @material scoping",
        href: "#features",
      },
      {
        title: "Past-Question Guides",
        description: "Researched, printable guides built from exam papers",
        href: "#features",
      },
      {
        title: "Quiz Arena Battles",
        description: "Compete live with 2–4 classmates via room code",
        href: "#features",
      },
      {
        title: "Assignment Solver",
        description: "Worked math & code solutions + shareable portfolios",
        href: "#features",
      },
      {
        title: "Quizzes & Flashcards",
        description: "MCQ, flip flashcards, and short-answer drills",
        href: "#features",
      },
      {
        title: "Pomodoro & Quick Notes",
        description: "Focused 25/5 sessions with synced conflict-safe notes",
        href: "#features",
      },
    ],
    featured: {
      eyebrow: "Featured",
      title: "Built for Deep Understanding",
      description:
        "Everything from past-paper study guides to live Quiz Arena rooms in one calm light workspace.",
      href: "#workspace",
      image: "/assets/redesign/lerna-og-cover.jpg",
      imageAlt: "Lerna AI studio composition on warm limestone plinths",
    },
  },
  {
    id: "suite",
    label: "Study Suite",
    eyebrow: "Every Study Format",
    title: "Organize by Course",
    description:
      "Keep PDFs, DOCX slides, past questions, study guides, quizzes, and session notes tied to each subject.",
    ctaLabel: "Open Courses Hub",
    ctaHref: "/courses",
    capabilitiesLabel: "Tools Included",
    capabilities: [
      {
        title: "Courses Hub",
        description: "Group lectures, guides, and quizzes by course code",
        href: "#workspace",
      },
      {
        title: "Document Library",
        description: "Upload PDF, DOCX, PPTX, TXT, and lecture images",
        href: "#how-it-works",
      },
      {
        title: "Shareable Portfolios",
        description: "Publish individual worked solutions or full collections",
        href: "#features",
      },
      {
        title: "Persistent Sessions",
        description: "Reopen any study conversation across devices",
        href: "#study-flow",
      },
      {
        title: "Answer & Explain Modes",
        description: "Switch between concise solutions and guided walk-throughs",
        href: "#features",
      },
      {
        title: "Adaptive Preferences",
        description: "Tailor teaching style, difficulty, and daily study goals",
        href: "#pricing",
      },
    ],
    featured: {
      eyebrow: "New Release",
      title: "Past-Question Study Guides",
      description:
        "Upload a past exam paper to generate a cited study guide before you save it to your course.",
      href: "#features",
      image: "/assets/redesign/lerna-feature-guides.jpg",
      imageAlt: "Lerna Past-Question Study Guide volume on warm ivory plinth",
    },
  },
  {
    id: "workflow",
    label: "How It Works",
    eyebrow: "Notes to Mastery",
    title: "Three Steps to Ready",
    description:
      "Upload your course materials, study with citations and active recall, and walk into exams confident.",
    ctaLabel: "See walkthrough",
    ctaHref: "#how-it-works",
    capabilitiesLabel: "Study Flow",
    capabilities: [
      {
        title: "01. Upload Materials",
        description: "Drop lecture PDFs, slides, images, or past papers",
        href: "#how-it-works",
      },
      {
        title: "02. Scope & Ask",
        description: "Use @mentions to cite exact documents in chat",
        href: "#how-it-works",
      },
      {
        title: "03. Practice & Battle",
        description: "Generate quizzes, flashcards, or launch Quiz Arena",
        href: "#how-it-works",
      },
      {
        title: "04. Track Progress",
        description: "Keep notes, session recaps, and quiz reviews synced",
        href: "#compare",
      },
    ],
    featured: {
      eyebrow: "Live Multiplayer",
      title: "Quiz Arena Study Battles",
      description:
        "Spin up a 6-character code and test your class knowledge live on a timed leaderboard.",
      href: "#features",
      image: "/assets/redesign/lerna-feature-arena.jpg",
      imageAlt: "Lerna Quiz Arena podium sculpture and floating quiz tiles",
    },
  },
];

interface LandingNavbarProps {
  isAuthenticated?: boolean;
  onOpenAuth?: (mode: "login" | "signup") => void;
}

export function LandingNavbar({ isAuthenticated = false, onOpenAuth }: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [activeMenu, setActiveMenu] = React.useState<MegaMenuId | null>(null);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = (id: MegaMenuId) => {
    clearCloseTimer();
    setActiveMenu(id);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  const closeImmediately = () => {
    clearCloseTimer();
    setActiveMenu(null);
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  const currentMenu = MEGA_MENUS.find((m) => m.id === activeMenu) ?? null;

  return (
    <>
      <div className="border-b border-[#e5e2da] bg-[#f7f6f2] px-4 py-2 text-center text-xs text-[#5c5b57]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5">
          <span className="rounded bg-[#f5d90a] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#141413]">
            New
          </span>
          <span>
            Past-Question Study Guides, Live Quiz Arena battles &amp; Shareable Assignment Portfolios are live.
          </span>
          <Link
            href="#features"
            className="inline-flex items-center gap-0.5 font-medium text-[#141413] underline decoration-[#cfcbc0] underline-offset-4 hover:decoration-[#141413]"
          >
            See what&apos;s new
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <header
        onMouseLeave={scheduleClose}
        className="sticky top-0 z-40 w-full border-b border-[#e5e2da]/80 bg-white/92 backdrop-blur-md"
      >
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <LernaLogo href="/" />

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
              {MEGA_MENUS.map((item) => {
                const isOpen = activeMenu === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-expanded={isOpen}
                    onMouseEnter={() => openMenu(item.id)}
                    onFocus={() => openMenu(item.id)}
                    onClick={() => setActiveMenu(isOpen ? null : item.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150 cursor-pointer",
                      isOpen
                        ? "bg-[#f1efe8] text-[#141413] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                        : "text-[#5c5b57] hover:bg-[#f6f5f0] hover:text-[#141413]"
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200",
                        isOpen ? "rotate-180 text-[#0d5c4d]" : "opacity-60"
                      )}
                    />
                  </button>
                );
              })}

              <Link
                href="#pricing"
                onMouseEnter={closeImmediately}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#5c5b57] transition-colors hover:bg-[#f6f5f0] hover:text-[#141413]"
              >
                Pricing
              </Link>
              <Link
                href="#faq"
                onMouseEnter={closeImmediately}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#5c5b57] transition-colors hover:bg-[#f6f5f0] hover:text-[#141413]"
              >
                FAQ
              </Link>
            </nav>
          </div>

          <div onMouseEnter={closeImmediately} className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                href="/chat"
                className={cn(
                  buttonVariants({ variant: "brand", size: "sm", pill: true }),
                  "pl-4 pr-1.5 gap-2"
                )}
              >
                <span>Open workspace</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f5d90a] text-[#141413]">
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: "secondary", size: "sm", pill: true }))}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={(e) => {
                    if (onOpenAuth) {
                      e.preventDefault();
                      onOpenAuth("signup");
                    }
                  }}
                  className={cn(
                    buttonVariants({ variant: "brand", size: "sm", pill: true }),
                    "pl-4 pr-1.5 gap-2"
                  )}
                >
                  <span>Start studying</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f5d90a] text-[#141413]">
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              </>
            )}
          </div>

          <Button
            variant="secondary"
            size="icon-sm"
            className="md:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        {/* Full-Width Hover-Triggered 3-Column Mega-Menu */}
        <AnimatePresence>
          {currentMenu && (
            <div
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleClose}
              className="hidden md:block absolute left-0 right-0 top-full z-50 px-4 pt-2 sm:px-6"
            >
              <motion.div
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)", y: -6 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)", y: -4 }}
                transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto max-w-6xl overflow-hidden rounded-[24px] border border-[#e3dfd6] bg-[#faf9f5]/98 backdrop-blur-xl shadow-[0_28px_70px_-18px_rgba(20,20,19,0.22),inset_0_1px_0_rgba(255,255,255,0.95)]"
              >
                <div key={currentMenu.id} className="grid grid-cols-12 animate-blur-in">
                  {/* Left Intro */}
                  <div className="col-span-4 flex flex-col justify-between border-r border-[#e8e5dd] p-7 lg:p-8">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#73716b]">
                        {currentMenu.eyebrow}
                      </p>
                      <h3 className="mt-3 font-editorial text-3xl font-normal tracking-tight leading-[1.12] text-[#141413]">
                        {currentMenu.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#5c5b57]">
                        {currentMenu.description}
                      </p>
                    </div>

                    <div className="mt-7">
                      <Link
                        href={currentMenu.ctaHref}
                        onClick={closeImmediately}
                        className={cn(
                          buttonVariants({ variant: "brand", size: "md", pill: true }),
                          "px-5"
                        )}
                      >
                        {currentMenu.ctaLabel}
                      </Link>
                    </div>
                  </div>

                  {/* Center Matrix */}
                  <div className="col-span-5 p-7 lg:p-8">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#73716b]">
                      {currentMenu.capabilitiesLabel}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2.5">
                      {currentMenu.capabilities.map((cap) => (
                        <Link
                          key={cap.title}
                          href={cap.href}
                          onClick={closeImmediately}
                          className="group -mx-2 rounded-xl px-2.5 py-2 transition-colors hover:bg-white hover:shadow-[0_2px_8px_-4px_rgba(20,20,19,0.08)]"
                        >
                          <div className="flex items-center justify-between gap-1 text-[13px] font-semibold text-[#141413] group-hover:text-[#0d5c4d] transition-colors">
                            <span>{cap.title}</span>
                            <ArrowRight className="h-3 w-3 opacity-0 -translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0" />
                          </div>
                          <p className="mt-0.5 text-xs leading-snug text-[#6f6d65]">
                            {cap.description}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Right Visual Spotlight */}
                  <div className="col-span-3 p-7 lg:p-8 pl-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#73716b]">
                      {currentMenu.featured.eyebrow}
                    </p>
                    <Link
                      href={currentMenu.featured.href}
                      onClick={closeImmediately}
                      className="group mt-3.5 block overflow-hidden rounded-2xl bg-[#181816] p-3 text-white shadow-[0_14px_32px_-12px_rgba(20,20,19,0.38)] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#f3f1ea]">
                        <Image
                          src={currentMenu.featured.image}
                          alt={currentMenu.featured.imageAlt}
                          fill
                          sizes="260px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="px-1.5 pt-3 pb-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-white">
                          <span>{currentMenu.featured.title}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#f5d90a] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#b8b5ad]">
                          {currentMenu.featured.description}
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#e5e2da] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              <Link
                href="#features"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#f7f6f2]"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#f7f6f2]"
              >
                How It Works
              </Link>
              <Link
                href="#compare"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#f7f6f2]"
              >
                Compare
              </Link>
              <Link
                href="#pricing"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#f7f6f2]"
              >
                Pricing
              </Link>
              <Link
                href="#faq"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#f7f6f2]"
              >
                FAQ
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#efece6] pt-4">
              {isAuthenticated ? (
                <Link
                  href="/chat"
                  className={cn(buttonVariants({ variant: "brand", size: "md", pill: true }), "col-span-2 w-full")}
                >
                  Open workspace
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={cn(buttonVariants({ variant: "secondary", size: "md", pill: true }), "w-full")}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className={cn(buttonVariants({ variant: "brand", size: "md", pill: true }), "w-full")}
                  >
                    Start studying
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
