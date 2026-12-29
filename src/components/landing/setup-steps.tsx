"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Upload your notes, slides & past papers",
    description:
      "Add PDFs, Word documents, PowerPoint decks, or photos into a Course. Lerna indexes every page privately in your workspace.",
    badge: "Course materials indexed",
    cardTitle: "BIO201_Cellular_Notes.pdf · Ready",
    cardNote: "Searchable with @citations across chat, quizzes, and past-question guides.",
    image: "/assets/redesign/lerna-step-upload.jpg",
    alt: "Overhead view of laptop, emerald hardcover course binder, and glass upload prism on sunlit stone desk",
  },
  {
    number: "02",
    title: "Study with citations, guides & Pomodoro notes",
    description:
      "Ask questions scoped to specific files, generate past-question study guides, or run 25/5 focus sessions with conflict-safe Quick Notes.",
    badge: "Grounded explanations",
    cardTitle: "Study guide & Quick Notes synced",
    cardNote: "Every revision and conversation stays saved across laptop and phone.",
    image: "/assets/redesign/lerna-step-setup.jpg",
    alt: "Student studying with laptop on a calm sunlit desk",
  },
  {
    number: "03",
    title: "Test yourself & battle in Quiz Arena",
    description:
      "Practice with generated MCQs, flip flashcards, and written answers—or invite classmates into a live timed Quiz Arena room.",
    badge: "Exam ready",
    cardTitle: "Arena Room K9X2P4 · 92% Score",
    cardNote: "Review missed questions right away and reinforce weak concepts.",
    image: "/assets/redesign/lerna-step-master.jpg",
    alt: "Student checking live study progress on phone beside open notebook and brass pen",
  },
];

const AUTO_ADVANCE_MS = 5500;

export function SetupStepsSection() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const reduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, activeIndex, reduceMotion]);

  const handleSelect = (idx: number) => {
    setPaused(true);
    setActiveIndex(idx);
  };

  const current = STEPS[activeIndex];

  return (
    <section
      id="how-it-works"
      className="bg-white py-20 sm:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c4d]">
            How It Works
          </p>
          <h2 className="mt-2.5 font-editorial text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-tight text-[#141413] text-balance">
            Go from messy lecture slides to exam readiness in minutes
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Spring Stepper */}
          <div className="lg:col-span-5">
            <div className="relative space-y-2 border-l border-[#e8e5dd] pl-4">
              {STEPS.map((step, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    className="relative w-full rounded-xl px-4 py-4 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30"
                  >
                    {active && (
                      <motion.div
                        layoutId="lerna-how-it-works-pill"
                        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-[#faf9f5] ring-1 ring-[#141413]/[0.06]"
                      />
                    )}

                    {active && (
                      <motion.span
                        layoutId="lerna-how-it-works-bar"
                        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute -left-[17.5px] top-3 bottom-3 w-[3px] rounded-full bg-[#0d5c4d]"
                      />
                    )}

                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold transition-colors",
                          active ? "text-[#0d5c4d]" : "text-[#8c8a82]"
                        )}
                      >
                        {step.number}
                      </span>
                      <h3
                        className={cn(
                          "font-display text-[15px] font-semibold transition-colors",
                          active ? "text-[#141413]" : "text-[#5c5b57]"
                        )}
                      >
                        {step.title}
                      </h3>
                    </div>

                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.div
                          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0, filter: "blur(4px)" }}
                          animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
                          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, filter: "blur(4px)" }}
                          transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pt-2 text-sm leading-relaxed text-[#5c5b57]">
                            {step.description}
                          </p>
                          {!paused && !reduceMotion && (
                            <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-[#e8e5dd]">
                              <motion.div
                                key={`progress-${activeIndex}`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: "linear" }}
                                style={{ originX: 0 }}
                                className="h-full w-full bg-[#0d5c4d]"
                              />
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>

            <div className="pt-7 pl-4">
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: "primary", size: "lg", pill: true }))}
              >
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Blur-Crossfade Photographic Stage */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto max-w-xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f7f6f2] ring-1 ring-[#141413]/[0.07]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={current.number}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(10px)", scale: 1.03 }}
                    animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(10px)", scale: 0.985 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={current.image}
                      alt={current.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 600px"
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 sm:inset-x-auto sm:left-5 sm:bottom-5 sm:w-[320px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={current.number}
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                      transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-xl bg-white/92 p-4 backdrop-blur-md shadow-[0_14px_34px_-10px_rgba(20,20,19,0.2)] ring-1 ring-[#141413]/[0.06]"
                    >
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf4f1] px-2.5 py-0.5 text-[11px] font-medium text-[#0d5c4d]">
                        <CheckCircle2 className="h-3 w-3" />
                        {current.badge}
                      </div>
                      <h4 className="mt-2 font-display text-sm font-semibold text-[#141413]">
                        {current.cardTitle}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#5c5b57]">
                        {current.cardNote}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
