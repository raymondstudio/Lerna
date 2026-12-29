"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Mic, Send, Sparkles, Swords, Trophy } from "lucide-react";
import {
  SvgFeatureArena,
  SvgFeatureAssignments,
  SvgFeatureGuides,
  SvgFeatureQuiz,
  SvgFeatureStudy,
  SvgFeatureTutor,
} from "@/components/brand/custom-svgs";
import { buttonVariants } from "@/components/ui/button";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import { StudioAvatar } from "@/components/ui/studio-avatar";
import { cn } from "@/lib/utils";

const ALL_CAPABILITIES = [
  {
    Svg: SvgFeatureTutor,
    title: "AI Chat & @Citations",
    description:
      "Ask questions and scope answers to a specific course or lecture PDF using @mentions, with clickable document sources.",
    href: "/chat",
  },
  {
    Svg: SvgFeatureGuides,
    title: "Past-Question Study Guides",
    description:
      "Upload an exam paper to create a researched, source-cited, print-ready study guide before saving it to any course.",
    href: "/course-materials",
    badge: "New",
  },
  {
    Svg: SvgFeatureArena,
    title: "Live Quiz Arena",
    description:
      "Spin up a 6-character battle room, invite 2–4 classmates, and race through timed course questions together.",
    href: "/arena",
    badge: "New",
  },
  {
    Svg: SvgFeatureAssignments,
    title: "Assignment Solver & Portfolios",
    description:
      "Upload problem sets for Answer or Explain solutions with math & code formatting, then publish shareable portfolio links.",
    href: "/assignments",
    badge: "New",
  },
  {
    Svg: SvgFeatureQuiz,
    title: "Quizzes & Flip Flashcards",
    description:
      "Generate MCQs, interactive 3D flashcards, and written short-answer checks, then retry the questions you missed.",
    href: "/quiz",
  },
  {
    Svg: SvgFeatureStudy,
    title: "Pomodoro Sessions & Notes",
    description:
      "Track topics with a 25/5 focus timer, keep conflict-safe auto-saving Quick Notes, and finish with an AI session recap.",
    href: "/study",
  },
];

export function FeatureSuiteSection() {
  return (
    <section id="features" className="border-y border-[#e5e2da] bg-[#f7f6f2] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Editorial Overview + 6 Capability Blocks (open-selar layout) */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c4d]">
              Everything Built In
            </p>
            <h2 className="mt-3 font-editorial text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight leading-[1.08] text-[#141413] text-balance">
              Every tool you need from first lecture to exam day
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#5c5b57]">
              Lerna brings together cited tutoring, past-question guides, assignment walkthroughs, multiplayer study battles, and focused study timers in one place.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/courses"
                className={cn(buttonVariants({ variant: "stone", size: "lg", pill: true }))}
              >
                Explore Courses Hub
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/materials"
                className="text-xs font-medium text-[#5c5b57] underline decoration-[#cfcbc0] underline-offset-4 hover:text-[#141413]"
              >
                Upload study materials
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2">
            {ALL_CAPABILITIES.map(({ Svg, title, description, badge, href }) => (
              <Link key={title} href={href} className="group flex items-start gap-4">
                <Svg className="h-11 w-11 shrink-0 transition-transform duration-200 group-hover:scale-105" />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-[15px] font-semibold text-[#141413] group-hover:text-[#0d5c4d] transition-colors">
                      {title}
                    </h3>
                    {badge && (
                      <span className="rounded bg-[#f5d90a] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#141413]">
                        {badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b57]">{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Plud-Inspired Coded Live UI Cards + Custom 3D Studio Visuals (2x2 Showcase) */}
        <div className="mt-20 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Ask Lerna with @Citations (Interactive UI Preview + 3D Studio Asset) */}
          <article
            data-cursor-label="AI Tutor"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border card-3d card-3d-hover p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 items-center">
              {/* Coded Plud-inspired Chat Preview */}
              <div className="sm:col-span-7 space-y-3 rounded-2xl border border-[#e8e5dd] bg-[#faf9f5] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div className="flex justify-end">
                  <div className="rounded-2xl rounded-tr-sm bg-[#142c28] px-3.5 py-2 text-xs font-medium text-white shadow-sm">
                    @BIO201 Why do cells need oxygen?
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <LernaMascot size="sm" showStatusDot />
                  <div className="flex-1 rounded-2xl rounded-tl-sm border border-[#e5e2da] bg-white p-3 shadow-sm">
                    <p className="text-xs leading-relaxed text-[#141413]">
                      Oxygen accepts electrons at the end of the respiratory chain so cells keep producing ATP.
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#cfe5dd] bg-[#eaf4f1] px-2.5 py-0.5 text-[11px] font-medium text-[#0d5c4d]">
                      <FileText className="h-3 w-3" />
                      <span>Cellular_Respiration.pdf</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-full border border-[#0d5c4d]/35 bg-white px-3.5 py-1.5 text-[11px] text-[#8c8a82]">
                  <span>Ask a follow-up with @materials…</span>
                  <span className="flex items-center gap-1.5">
                    <Mic className="h-3.5 w-3.5 text-[#5c5b57]" />
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0d5c4d] text-white">
                      <Send className="h-3 w-3" />
                    </span>
                  </span>
                </div>
              </div>

              {/* Studio 3D Render */}
              <div className="sm:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e8e5dd] bg-[#faf9f5]">
                  <Image
                    src="/assets/redesign/lerna-feature-tutor.jpg"
                    alt="Frosted document pages with highlighted golden citation pin and emerald chat block"
                    fill
                    sizes="(max-width: 1024px) 100vw, 260px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#efece6]">
              <h3 className="font-editorial text-2xl font-normal text-[#141413]">
                Ask Lerna about your exact notes.
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b57]">
                Scope any question with <span className="font-mono text-xs text-[#0d5c4d]">@course</span> or{" "}
                <span className="font-mono text-xs text-[#0d5c4d]">@document</span> and verify every answer against clickable source files.
              </p>
            </div>
          </article>

          {/* Card 2: Past-Question Study Guides */}
          <article
            data-cursor-label="Study Guides"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border card-3d card-3d-hover p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 items-center">
              <div className="sm:col-span-7 space-y-2.5 rounded-2xl border border-[#e8e5dd] bg-[#faf9f5] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf4f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0d5c4d]">
                    <Sparkles className="h-3 w-3" />
                    Past-Question Draft
                  </span>
                  <span className="font-mono text-[11px] text-[#5c5b57]">12 questions covered</span>
                </div>

                <div className="rounded-xl border border-[#e5e2da] bg-white p-3 space-y-2">
                  <div className="text-xs font-semibold text-[#141413]">
                    CSC301 — Operating Systems Exam Guide
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-[#5c5b57]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0d5c4d] shrink-0" />
                      <span>Deadlock prevention &amp; Banker&apos;s algorithm</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#5c5b57]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0d5c4d] shrink-0" />
                      <span>Virtual memory paging &amp; TLB hit math</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-[#73716b]">Print-ready A4 PDF export</span>
                  <span className="rounded-full bg-[#1c1c1a] px-2.5 py-1 text-[10px] font-semibold text-white">
                    Save to Course
                  </span>
                </div>
              </div>

              <div className="sm:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e8e5dd] bg-[#faf9f5]">
                  <Image
                    src="/assets/redesign/lerna-feature-guides.jpg"
                    alt="Sculpted emerald bound study guide volume over ivory exam sheets with brass clip"
                    fill
                    sizes="(max-width: 1024px) 100vw, 260px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#efece6]">
              <h3 className="font-editorial text-2xl font-normal text-[#141413]">
                Turn past papers into complete study guides.
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b57]">
                Upload a past-question PDF, DOCX, or image. Lerna researches each topic, formats a clean guide with citations, and lets you print or save it to a course.
              </p>
            </div>
          </article>

          {/* Card 3: Live Multiplayer Quiz Arena */}
          <article
            data-cursor-label="Quiz Arena"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border card-3d card-3d-hover p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 items-center">
              <div className="sm:col-span-7 space-y-2.5 rounded-2xl border border-[#e8e5dd] bg-[#faf9f5] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                    <Swords className="h-3.5 w-3.5 text-[#0d5c4d]" />
                    Room <span className="font-mono text-[#0d5c4d]">K9X2P4</span>
                  </span>
                  <span className="rounded-full bg-[#f5d90a] px-2 py-0.5 font-mono text-[10px] font-bold text-[#141413]">
                    02:45 left
                  </span>
                </div>

                <div className="space-y-1.5">
                  {[
                    { name: "Adaeze N.", score: "9/10", width: "90%" },
                    { name: "David K.", score: "8/10", width: "80%" },
                    { name: "Maya T.", score: "7/10", width: "70%" },
                  ].map((player, idx) => (
                    <div
                      key={player.name}
                      className="flex items-center gap-2.5 rounded-xl border border-[#e8e5dd] bg-white px-2.5 py-1.5"
                    >
                      <StudioAvatar name={player.name} size="xs" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[#141413] truncate">{player.name}</span>
                          <span className="font-mono text-[#0d5c4d] font-semibold">{player.score}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#efece6]">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              idx === 0 ? "bg-[#0d5c4d]" : "bg-[#6aa6a0]"
                            )}
                            style={{ width: player.width }}
                          />
                        </div>
                      </div>
                      {idx === 0 && <Trophy className="h-3.5 w-3.5 text-[#d97706] shrink-0" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e8e5dd] bg-[#faf9f5]">
                  <Image
                    src="/assets/redesign/lerna-feature-arena.jpg"
                    alt="Stepped emerald and frosted glass podium with brushed gold trophy sphere"
                    fill
                    sizes="(max-width: 1024px) 100vw, 260px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#efece6]">
              <h3 className="font-editorial text-2xl font-normal text-[#141413]">
                Battle classmates live in Quiz Arena.
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b57]">
                Host a timed course battle in seconds, share the 6-character code, watch live progress, and celebrate the podium finish together.
              </p>
            </div>
          </article>

          {/* Card 4: Assignments & Shareable Portfolios */}
          <article
            data-cursor-label="Assignments"
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border card-3d card-3d-hover p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 items-center">
              <div className="sm:col-span-7 space-y-2.5 rounded-2xl border border-[#e8e5dd] bg-[#faf9f5] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-[#cfe5dd] bg-[#eaf4f1] px-2 py-0.5 text-[10px] font-semibold text-[#0d5c4d]">
                    MTH204 · Explain Mode
                  </span>
                  <span className="text-[11px] font-medium text-[#0d5c4d]">Public link ready</span>
                </div>

                <div className="rounded-xl border border-[#e5e2da] bg-white p-3 space-y-1.5">
                  <div className="text-xs font-semibold text-[#141413]">
                    Eigenvalues &amp; Differential Systems
                  </div>
                  <div className="rounded-lg bg-[#f7f6f2] px-2.5 py-1.5 font-mono text-[11px] text-[#454440]">
                    det(A - λI) = 0 → λ₁ = 3, λ₂ = -1
                  </div>
                  <p className="text-[11px] text-[#5c5b57]">
                    Step-by-step worked solution with follow-up Q&amp;A.
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#73716b]">
                  <span>Single solution or full portfolio</span>
                  <span className="font-mono text-[#141413]">/share/collection/…</span>
                </div>
              </div>

              <div className="sm:col-span-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e8e5dd] bg-[#faf9f5]">
                  <Image
                    src="/assets/redesign/lerna-feature-assignments.jpg"
                    alt="Frosted glass slate etched with sine curve beside emerald seal and interlocking gold ring"
                    fill
                    sizes="(max-width: 1024px) 100vw, 260px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#efece6]">
              <h3 className="font-editorial text-2xl font-normal text-[#141413]">
                Solve assignments and share clean portfolios.
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b57]">
                Switch between <strong className="font-semibold text-[#141413]">Answer</strong> and{" "}
                <strong className="font-semibold text-[#141413]">Explain</strong> modes with rendered equations and code, then publish a read-only study portfolio link.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
