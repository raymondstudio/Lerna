"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { buttonVariants } from "@/components/ui/button";
import { StudioAvatar } from "@/components/ui/studio-avatar";
import { ForgotPasswordModal } from "@/components/auth/forgot-password-modal";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white text-[#141413]">
      <div className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <LernaLogo href="/" />
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "secondary", size: "sm", pill: true }))}
          >
            Log in
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[390px] py-12 animate-blur-in">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5b57] hover:text-[#141413] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to login
          </Link>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0d5c4d]">
            Account Recovery
          </p>
          <div className="mt-2">
            <ForgotPasswordModal
              onSwitchToLogin={() => router.push("/login")}
              onClose={() => router.push("/login")}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#8c8a82]">
          <span>Lerna AI Study Studio</span>
          <Link href="/register" className="hover:text-[#141413]">
            Create a new account →
          </Link>
        </div>
      </div>

      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between border-l border-[#e5e2da] bg-[#f4f2ec] p-12">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b57]">
            Protected Accounts
          </span>
          <span className="rounded-full border border-[#e5e2da] bg-white px-3 py-1 text-xs font-medium text-[#0d5c4d]">
            Single-Use Recovery
          </span>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-[0_24px_50px_-20px_rgba(20,20,19,0.18)]">
            <Image
              src="/assets/redesign/lerna-auth-recovery.jpg"
              alt="Frosted acrylic passkey slab resting on matte emerald base beside brass circular seal"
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
              Get back to studying in seconds.
            </h2>
            <p className="text-sm leading-relaxed text-[#5c5b57]">
              Recovery links stay bound to your browser session and expire cleanly once your new password is set.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#e2dfd7] pt-5 text-xs text-[#5c5b57]">
          <span>“Every session and note was right where I left it.”</span>
          <span className="inline-flex shrink-0 items-center gap-2 font-medium text-[#141413]">
            <StudioAvatar name="David K." size="xs" />
            <span>David K. · Law</span>
          </span>
        </div>
      </div>
    </div>
  );
}
