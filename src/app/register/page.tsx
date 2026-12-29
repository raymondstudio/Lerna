"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { buttonVariants } from "@/components/ui/button";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import { SignupForm } from "@/components/auth/signup-form";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");

  const previewName =
    firstName.trim() || lastName.trim()
      ? `${firstName} ${lastName}`.trim()
      : "Adaeze Nwosu";

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141413]">
      <header className="w-full border-b border-[#e5e2da] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <LernaLogo href="/" />

          <div className="hidden sm:flex items-center gap-3 text-xs">
            {[
              { n: 1, label: "Account" },
              { n: 2, label: "Personalize" },
              { n: 3, label: "Study Studio" },
            ].map((item, idx) => (
              <div key={item.n} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold",
                    item.n === 1 ? "text-[#0d5c4d]" : "text-[#9c9a92]"
                  )}
                >
                  0{item.n}
                </span>
                <span
                  className={cn(
                    "font-medium",
                    item.n === 1 ? "text-[#141413]" : "text-[#9c9a92]"
                  )}
                >
                  {item.label}
                </span>
                {idx < 2 && <span className="h-px w-6 bg-[#e5e2da]" />}
              </div>
            ))}
          </div>

          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "secondary", size: "sm", pill: true }))}
          >
            Log in
          </Link>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 flex items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-[430px] animate-blur-in">
            <div className="mb-7 grid grid-cols-3 gap-2">
              <div className="h-1 rounded-full bg-[#0d5c4d]" />
              <div className="h-1 rounded-full bg-[#e5e2da]" />
              <div className="h-1 rounded-full bg-[#e5e2da]" />
            </div>

            <SignupForm
              redirectTo="/chat"
              onNameChange={(first, last) => {
                setFirstName(first);
                setLastName(last);
              }}
            />
          </div>
        </div>

        {/* Right Warm Alabaster Workspace Preview */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-center border-l border-[#e5e2da] bg-[#f4f2ec] p-12">
          <div className="mx-auto w-full max-w-lg">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0d5c4d]">
              Workspace Preview
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal tracking-tight text-[#141413]">
              Your personal AI study space is ready.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5c5b57]">
              Upload lecture PDFs, generate past-question guides, solve assignments, and keep every session saved in one place.
            </p>

            <div className="relative mt-7 overflow-hidden rounded-3xl shadow-[0_26px_60px_-20px_rgba(20,20,19,0.2)]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/assets/redesign/lerna-auth-signup.jpg"
                  alt="Frosted study blocks on warm limestone pedestal beside emerald fountain cylinder and gold emblem"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 512px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_26px_8px_rgba(244,242,236,0.35)]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#e8e5dd]/80 bg-white/92 px-5 py-4 backdrop-blur-md">
                <div className="flex min-w-0 items-center gap-3">
                  <LernaMascot size="md" showStatusDot mood="study" />
                  <div className="min-w-0">
                    <div className="truncate font-script pt-0.5 text-[21px] leading-none text-[#0d5c4d]">
                      {previewName}&apos;s Studio
                    </div>
                    <div className="mt-1 truncate font-mono text-[11px] text-[#5c5b57]">
                      Courses · Guides · Arena · Notes
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold text-white btn-tactile-brand">
                  Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
