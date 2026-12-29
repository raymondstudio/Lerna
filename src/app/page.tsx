"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { buttonVariants } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { LoginForm } from "@/components/auth/login-form";
import { SignupForm } from "@/components/auth/signup-form";
import { ForgotPasswordModal } from "@/components/auth/forgot-password-modal";
import { ResetPasswordModal } from "@/components/auth/reset-password-modal";
import { CustomLandingCursor } from "@/components/landing/custom-cursor";
import { LandingNavbar } from "@/components/landing/navbar";
import { HeroStage } from "@/components/landing/hero-canvas";
import { TonalWorkspaceShowcase } from "@/components/landing/tonal-showcase";
import { FeatureSuiteSection } from "@/components/landing/feature-suite";
import { SetupStepsSection } from "@/components/landing/setup-steps";
import { StudyFlowBand } from "@/components/landing/study-flow-band";
import { CompareSection } from "@/components/landing/compare-section";
import { TestimonialsSection } from "@/components/landing/testimonials";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";
import { LandingFooter } from "@/components/landing/footer";
import { cn } from "@/lib/utils";

function HomePageContent() {
  const [activeModal, setActiveModal] = useState<"login" | "signup" | "forgot" | "reset" | null>(null);
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    const auth = searchParams.get("auth");
    if (auth === "login" || auth === "signup" || auth === "reset") {
      queueMicrotask(() => {
        setActiveModal(auth);
      });
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141413]">
      <CustomLandingCursor />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Lerna AI",
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "NGN" },
            description:
              "Ask questions about your learning materials, build past-question study guides, solve assignments, and compete in Quiz Arena.",
          }),
        }}
      />

      <LandingNavbar
        isAuthenticated={!authLoading && Boolean(user)}
        onOpenAuth={(mode) => setActiveModal(mode)}
      />

      <main className="flex-1">
        <HeroStage onOpenSignup={() => setActiveModal("signup")} />

        <TonalWorkspaceShowcase />

        <FeatureSuiteSection />

        <SetupStepsSection />

        <StudyFlowBand />

        <CompareSection />

        <TestimonialsSection />

        {/* Editorial Playbook / Guide Spotlight */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 items-center gap-12 rounded-3xl bg-[#efece6] p-8 sm:p-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c4d]">
                  Exam Prep Spotlight
                </p>
                <h2 className="mt-3 font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#141413] text-balance">
                  Turn scattered PDFs into calm, repeatable mastery
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#454440]">
                  Bring your lecture notes, past exam papers, worked assignments, and revision sessions into one place. Keep every conversation and note synced so you pick up right where you left off.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/?auth=signup"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveModal("signup");
                    }}
                    className={cn(buttonVariants({ variant: "primary", size: "lg", pill: true }))}
                  >
                    Start studying free
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/course-materials"
                    className={cn(buttonVariants({ variant: "secondary", size: "lg", pill: true }))}
                  >
                    Build a study guide
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 flex justify-center">
                <div className="relative aspect-square w-full max-w-sm overflow-hidden rounded-2xl shadow-xl">
                  <Image
                    src="/assets/redesign/lerna-playbook-cover.jpg"
                    alt="Minimalist linen hardcover study manual on bright warm stone surface"
                    fill
                    sizes="(max-width: 1024px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <PricingSection />

        <FaqSection />

        {/* Calm Closing CTA Band */}
        <section className="border-t border-[#efece6] bg-white py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal tracking-tight text-[#141413] text-balance">
              Ready to make every study session count?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[#5c5b57]">
              Create your free workspace in seconds, upload your first course PDF, and keep everything you learn organized.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/?auth=signup"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveModal("signup");
                }}
                data-cursor-label="Join Lerna"
                className={cn(
                  buttonVariants({ variant: "primary", size: "xl", pill: true }),
                  "pl-6 pr-2.5 gap-3"
                )}
              >
                <span>Start studying for free</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5d90a] text-[#141413]">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "secondary", size: "xl", pill: true }))}
              >
                Sign in to your account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />

      {/* Light-Mode Auth Modals (also support ?auth=login|signup|reset URL links) */}
      <Modal isOpen={activeModal === "login"} onClose={() => setActiveModal(null)}>
        <LoginForm
          onSwitchToSignup={() => setActiveModal("signup")}
          onSwitchToForgot={() => setActiveModal("forgot")}
          redirectTo="/chat"
          initialSuccessMessage={searchParams.get("message") || undefined}
          initialErrorMessage={searchParams.get("error") || undefined}
        />
      </Modal>

      <Modal isOpen={activeModal === "signup"} onClose={() => setActiveModal(null)}>
        <SignupForm onSwitchToLogin={() => setActiveModal("login")} redirectTo="/chat" />
      </Modal>

      <Modal isOpen={activeModal === "forgot"} onClose={() => setActiveModal(null)}>
        <ForgotPasswordModal
          onSwitchToLogin={() => setActiveModal("login")}
          onClose={() => setActiveModal(null)}
        />
      </Modal>

      <Modal isOpen={activeModal === "reset"} onClose={() => setActiveModal(null)}>
        <ResetPasswordModal
          onClose={() => setActiveModal(null)}
          onSuccess={() => setActiveModal("login")}
        />
      </Modal>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-[#0d5c4d] border-t-transparent animate-spin" />
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
