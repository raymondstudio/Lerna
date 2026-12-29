"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { buttonVariants } from "@/components/ui/button";
import { StudioAvatar } from "@/components/ui/studio-avatar";
import { LoginForm } from "@/components/auth/login-form";
import { cn } from "@/lib/utils";

function LoginContent() {
  const searchParams = useSearchParams();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white text-[#141413]">
      {/* Left Form Column */}
      <div className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <LernaLogo href="/" />
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: "secondary", size: "sm", pill: true }))}
          >
            Create account
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[390px] py-10 animate-blur-in">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0d5c4d]">
            Student Sign In
          </p>
          <div className="mt-2">
            <LoginForm
              redirectTo={searchParams.get("redirectTo") || "/chat"}
              initialSuccessMessage={searchParams.get("message") || undefined}
              initialErrorMessage={searchParams.get("error") || undefined}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#8c8a82]">
          <span>Lerna AI Study Studio</span>
          <Link href="/register" className="hover:text-[#141413]">
            Create a free workspace →
          </Link>
        </div>
      </div>

      {/* Right Warm Alabaster Editorial Panel */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between border-l border-[#e5e2da] bg-[#f4f2ec] p-12">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b57]">
            Built for Learners
          </span>
          <span className="rounded-full border border-[#e5e2da] bg-white px-3 py-1 text-xs font-medium text-[#0d5c4d]">
            Persistent Sessions
          </span>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-[0_24px_50px_-20px_rgba(20,20,19,0.18)]">
            <Image
              src="/assets/redesign/lerna-auth-signin.jpg"
              alt="Sculptural deep emerald study vault beside frosted acrylic plates and a brushed brass sphere"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 448px"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl shadow-[inset_0_0_26px_10px_rgba(244,242,236,0.45)]"
            />
          </div>

          <div className="space-y-2">
            <h2 className="font-editorial text-2xl font-normal tracking-tight text-[#141413]">
              Keep your notes, guides, and courses in one calm studio.
            </h2>
            <p className="text-sm leading-relaxed text-[#5c5b57]">
              Reopen past study conversations across devices, build past-question guides, and jump into live Quiz Arena rooms with classmates.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#e2dfd7] pt-5 text-xs text-[#5c5b57]">
          <span>“Cut my midterm revision stress in half.”</span>
          <span className="inline-flex shrink-0 items-center gap-2 font-medium text-[#141413]">
            <StudioAvatar name="Sarah L." size="xs" />
            <span>Sarah L. · Pre-Med</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginContent />
    </Suspense>
  );
}
