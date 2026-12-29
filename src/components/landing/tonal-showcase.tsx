"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TonalWorkspaceShowcase() {
  return (
    <section id="workspace" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b57]">
            Study Workspace
          </p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-tight text-[#141413] text-balance">
            One calm workspace for every lecture, quiz, and deadline
          </h2>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-[#efece6] p-8 sm:p-12 lg:p-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#141413]">
                Courses, Guides &amp; Arena
              </h3>
              <p className="mt-4 text-[15px] text-[#454440] leading-relaxed">
                Keep{" "}
                <Link
                  href="/chat"
                  className="underline decoration-[#9c9a92] underline-offset-4 hover:text-[#141413] hover:decoration-[#141413]"
                >
                  AI chat sessions
                </Link>
                ,{" "}
                <Link
                  href="/course-materials"
                  className="underline decoration-[#9c9a92] underline-offset-4 hover:text-[#141413] hover:decoration-[#141413]"
                >
                  past-question guides
                </Link>
                ,{" "}
                <Link
                  href="/assignments"
                  className="underline decoration-[#9c9a92] underline-offset-4 hover:text-[#141413] hover:decoration-[#141413]"
                >
                  worked assignments
                </Link>
                ,{" "}
                <Link
                  href="/study"
                  className="underline decoration-[#9c9a92] underline-offset-4 hover:text-[#141413] hover:decoration-[#141413]"
                >
                  Pomodoro study notes
                </Link>
                , and{" "}
                <Link
                  href="/arena"
                  className="underline decoration-[#9c9a92] underline-offset-4 hover:text-[#141413] hover:decoration-[#141413]"
                >
                  live Quiz Arena battles
                </Link>{" "}
                organized inside one clutter-free light workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/chat"
                  data-cursor-label="Open App"
                  className={cn(buttonVariants({ variant: "secondary", size: "lg", pill: true }))}
                >
                  Open Lerna Workspace
                  <ArrowUpRight className="h-4 w-4 text-[#5c5b57]" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative">
              <div
                data-cursor-label="Light UI"
                className="relative lg:-mr-20 lg:-mb-20 overflow-hidden rounded-2xl border border-[#dcd8ce] bg-[#f4f3ef] shadow-[0_28px_70px_-20px_rgba(20,20,19,0.22)]"
              >
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/assets/redesign/lerna-workspace-preview.jpg"
                    alt="Lerna light-mode study dashboard preview showing study rings, flashcards, and progress analytics"
                    fill
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
