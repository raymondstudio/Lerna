import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { StudioAvatar } from "@/components/ui/studio-avatar";

export function AuthShell({
  title,
  description,
  eyebrow = "Lerna Account",
  image = "/assets/redesign/lerna-auth-recovery.jpg",
  imageAlt = "Sculptural emerald-spruce study prism and frosted acrylic slab on warm limestone",
  panelTitle = "A calm workspace built for deep understanding.",
  panelDescription = "Your lecture materials, past-question study guides, and persistent notes stay private and synced across devices.",
  quote = "Clean, focused, and easy to pick right back up before exams.",
  quoteAuthor = "Sarah L.",
  quoteLocation = "Pre-Med",
  children,
}: Readonly<{
  title: string;
  description: string;
  eyebrow?: string;
  image?: string;
  imageAlt?: string;
  panelTitle?: string;
  panelDescription?: string;
  quote?: string;
  quoteAuthor?: string;
  quoteLocation?: string;
  children: ReactNode;
}>) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white text-[#141413]">
      {/* Left Distraction-Free Form Column */}
      <section className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <LernaLogo href="/" />
          <Link
            href="/"
            className="text-xs font-medium text-[#5c5b57] hover:text-[#141413] transition-colors"
          >
            Back to home
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[400px] py-10 animate-blur-in">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0d5c4d]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#141413]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5c5b57]">{description}</p>
          <div className="mt-6">{children}</div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#8c8a82]">
          <span>Lerna AI Study Studio</span>
          <Link href="/privacy-policy" className="hover:text-[#141413]">
            Privacy Policy →
          </Link>
        </div>
      </section>

      {/* Right Warm Alabaster Editorial Panel */}
      <section className="hidden lg:flex lg:col-span-6 flex-col justify-between border-l border-[#e5e2da] bg-[#f4f2ec] p-12">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5c5b57]">
            Built for Learners
          </span>
          <span className="rounded-full border border-[#e5e2da] bg-white px-3 py-1 text-xs font-medium text-[#0d5c4d]">
            Protected Workspace
          </span>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-[0_24px_50px_-20px_rgba(20,20,19,0.18)]">
            <Image
              src={image}
              alt={imageAlt}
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
              {panelTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#5c5b57]">{panelDescription}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#e2dfd7] pt-5 text-xs text-[#5c5b57]">
          <span>“{quote}”</span>
          <span className="inline-flex shrink-0 items-center gap-2 font-medium text-[#141413]">
            <StudioAvatar name={quoteAuthor} size="xs" />
            <span>
              {quoteAuthor} · {quoteLocation}
            </span>
          </span>
        </div>
      </section>
    </div>
  );
}
