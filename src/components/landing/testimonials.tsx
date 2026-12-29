"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { StudioAvatar } from "@/components/ui/studio-avatar";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    quote:
      "I uploaded 50 pages of biology slides and an old past paper before midterms. Lerna turned them into a cited study guide and caught every topic I would have skipped.",
    author: "Sarah L.",
    role: "Pre-Med Student",
  },
  {
    quote:
      "Quiz Arena made group revision fun. Four of us joined with a 6-character code, raced through algorithms questions, and reviewed our weak spots right after.",
    author: "Alex M.",
    role: "Computer Science Junior",
  },
  {
    quote:
      "Having my Pomodoro timer, Quick Notes, and course chats persist across my laptop and phone means I never lose my train of thought between classes.",
    author: "David K.",
    role: "Law Student",
  },
  {
    quote:
      "The assignment Explain mode actually shows step-by-step math reasoning instead of dumping a final number—and sharing a clean link with my study group takes one click.",
    author: "Nia O.",
    role: "Engineering Graduate",
  },
];

export function TestimonialsSection() {
  const [index, setIndex] = React.useState(0);
  const reduceMotion = useReducedMotion();
  const current = TESTIMONIALS[index];

  const prev = () => setIndex((i) => (i === 0 ? TESTIMONIALS.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === TESTIMONIALS.length - 1 ? 0 : i + 1));

  return (
    <section id="testimonials" className="border-t border-[#efece6] bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 min-h-[168px]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#5c5b57]">
              Student Perspectives
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.blockquote
                key={current.author}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)", y: 6 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)", y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 font-editorial text-2xl sm:text-3xl lg:text-[34px] font-normal leading-[1.28] tracking-tight text-[#141413]"
              >
                “{current.quote}”
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between gap-6 border-t border-[#e8e5dd] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.author}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3"
              >
                <StudioAvatar name={current.author} size="md" showStatusDot />
                <div>
                  <div className="font-display text-base font-semibold text-[#141413]">
                    {current.author}
                  </div>
                  <div className="mt-0.5 text-sm text-[#5c5b57]">{current.role}</div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {TESTIMONIALS.map((t, i) => (
                  <button
                    key={t.author}
                    type="button"
                    aria-label={`View quote ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                      i === index ? "w-6 bg-[#0d5c4d]" : "w-1.5 bg-[#cfcbc0]"
                    )}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="icon-sm"
                  pill
                  onClick={prev}
                  aria-label="Previous quote"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon-sm"
                  pill
                  onClick={next}
                  aria-label="Next quote"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
