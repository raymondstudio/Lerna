"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FLOW_STEPS = [
  {
    step: "01",
    eyebrow: "Grounded",
    title: "Answers tied directly to your files",
    description:
      "Upload PDFs, DOCX slides, or lecture photos, then @mention any file in chat so explanations stay faithful to your course.",
    image: "/assets/redesign/lerna-feature-tutor.jpg",
    alt: "Frosted glass study pages with glowing golden citation pin beside emerald chat bubble",
  },
  {
    step: "02",
    eyebrow: "Private",
    title: "Your notes and uploads stay yours",
    description:
      "Study files, conversation history, and Quick Notes are stored privately per account—never used to train public models.",
    image: "/assets/redesign/lerna-flow-delivery.jpg",
    alt: "Translucent emerald clasp securing private study material plates",
  },
  {
    step: "03",
    eyebrow: "Exam Ready",
    title: "From past papers to live Quiz Arena",
    description:
      "Turn past questions into printable study guides, drill flashcards, and test your speed with classmates in timed Quiz Arena rooms.",
    image: "/assets/redesign/lerna-feature-arena.jpg",
    alt: "Emerald and frosted glass Quiz Arena podium crowned with gold sphere trophy",
  },
];

export function StudyFlowBand() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="study-flow"
      className="relative overflow-hidden bg-[#101614] py-20 sm:py-28 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#0d5c4d]/25 blur-[120px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#f5d90a]">
              Built for Real Studying
            </p>
            <h2 className="mt-2.5 font-editorial text-3xl sm:text-4xl lg:text-[46px] font-normal tracking-tight leading-[1.08] text-white text-balance">
              Every study workflow connected end to end.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-300">
              From importing your syllabus to walking into the exam hall—every guide, quiz, note, and battle stays linked to your courses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/course-materials"
              className={cn(
                buttonVariants({ variant: "brand", size: "lg", pill: true }),
                "px-6 font-semibold"
              )}
            >
              Try Past-Question Guides
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/arena"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg", pill: true }),
                "px-6 font-semibold"
              )}
            >
              Launch Quiz Arena
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute left-[10%] right-[10%] top-[22px] h-px border-t border-dashed border-white/20"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-7">
            {FLOW_STEPS.map((item, idx) => (
              <motion.article
                key={item.step}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, filter: "blur(6px)", y: 14 }}
                whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.48,
                  delay: reduceMotion ? 0 : idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col"
              >
                <div className="relative z-10 mb-5 flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1a2420] font-mono text-xs font-semibold text-[#f5d90a] ring-1 ring-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_6px_14px_rgba(0,0,0,0.4)] transition-colors duration-200 group-hover:bg-[#0d6956] group-hover:text-white">
                    {item.step}
                  </span>
                  <span className="bg-[#101614] pr-3 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300">
                    {item.eyebrow}
                  </span>
                </div>

                <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border card-3d card-3d-hover p-3 text-[#141413]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f7f6f2]">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 360px"
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="px-3 pt-5 pb-4">
                    <h3 className="font-display text-lg font-semibold tracking-tight text-[#141413]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5c5b57]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
