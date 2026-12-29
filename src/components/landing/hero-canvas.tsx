"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { HeroFlowBackdrop } from "@/components/brand/custom-svgs";
import { buttonVariants } from "@/components/ui/button";
import { StudioAvatar } from "@/components/ui/studio-avatar";
import { cn } from "@/lib/utils";

const STUDY_DISCIPLINES = [
  { name: "Organic Chemistry", style: "font-editorial italic text-[17px] text-[#141413]/85" },
  { name: "COMPUTER SCIENCE", style: "font-display tracking-[0.14em] text-xs font-bold text-[#464541]" },
  { name: "Constitutional Law", style: "font-editorial text-[17px] text-[#141413]/80" },
  { name: "Linear Algebra", style: "font-display tracking-tight text-sm font-semibold text-[#3f3e3a]" },
  { name: "Human Anatomy", style: "font-script text-[21px] text-[#0d5c4d]/85" },
  { name: "Macroeconomics", style: "font-mono text-xs tracking-[0.06em] font-semibold text-[#5c5b57]" },
  { name: "Systems Engineering", style: "font-editorial italic text-[17px] text-[#141413]/80" },
];

export function HeroStage({ onOpenSignup }: { onOpenSignup?: () => void }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-white">
      <HeroFlowBackdrop className="pointer-events-none absolute right-0 top-0 h-full w-[760px] max-w-none opacity-70" />

      <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 lg:pt-20 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Focused Editorial Proposition */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, filter: "blur(6px)", y: 10 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#e5e2da] bg-[#faf9f5] py-1 pl-1.5 pr-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="flex -space-x-2">
                <StudioAvatar name="Sarah L" size="xs" />
                <StudioAvatar name="Alex M" size="xs" />
                <StudioAvatar name="Nia O" size="xs" />
              </span>
              <span className="text-xs font-medium text-[#5c5b57]">
                A calm AI study workspace for every course
              </span>
            </div>

            <h1 className="mt-5 font-editorial text-4xl sm:text-5xl lg:text-[58px] font-normal tracking-[-0.025em] leading-[1.04] text-[#141413] text-balance">
              Understand your materials.{" "}
              <span className="italic text-[#5c5b57]">Keep what you learn.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base sm:text-[17px] leading-relaxed text-[#5c5b57]">
              Chat with your lecture slides using <span className="font-semibold text-[#141413]">@citations</span>, turn past papers into researched study guides, solve step-by-step assignments, and challenge classmates in live Quiz Arena battles.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/?auth=signup"
                onClick={(e) => {
                  if (onOpenSignup) {
                    e.preventDefault();
                    onOpenSignup();
                  }
                }}
                data-cursor-label="Start free"
                className={cn(
                  buttonVariants({ variant: "primary", size: "xl", pill: true }),
                  "pl-6 pr-2.5 gap-3"
                )}
              >
                <span>Get started free</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5d90a] text-[#141413]">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href="#how-it-works"
                className={cn(buttonVariants({ variant: "secondary", size: "xl", pill: true }))}
              >
                See how it works
                <ArrowUpRight className="h-4 w-4 text-[#5c5b57]" />
              </Link>
            </div>
          </motion.div>

          {/* Right Instant-Clarity Studio Showcase */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, filter: "blur(8px)", scale: 0.985 }}
            animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.56, delay: reduceMotion ? 0 : 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[560px]" data-cursor-label="Study suite">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl">
                <Image
                  src="/assets/redesign/lerna-hero-showcase.jpg"
                  alt="Lerna AI study tablet alongside linen course textbook and frosted file badge"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-3xl shadow-[inset_0_0_40px_20px_rgba(255,255,255,0.85)]"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean CSS Marquee of Academic Disciplines (respects prefers-reduced-motion) */}
        <div
          className="lerna-marquee-wrapper relative mt-16 overflow-hidden border-t border-[#efece6] pt-8"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          }}
        >
          <div className="lerna-marquee-track py-1">
            {[...STUDY_DISCIPLINES, ...STUDY_DISCIPLINES].map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                aria-hidden={idx >= STUDY_DISCIPLINES.length}
                className="mx-8 inline-flex shrink-0 items-center gap-2.5 select-none opacity-75 transition-opacity hover:opacity-100"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0d5c4d]/35" aria-hidden="true" />
                <span className={item.style}>{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
