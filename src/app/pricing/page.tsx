"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Shield, Star, Zap } from "lucide-react";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { buttonVariants } from "@/components/ui/button";
import { PaymentModal } from "@/components/payments/PaymentModal";
import { cn } from "@/lib/utils";

type Plan = "pro" | "premium";

const plans = [
  {
    id: "free" as const,
    name: "Free",
    price: "₦0",
    period: "",
    description: "Start learning with no commitment.",
    features: [
      "Cited AI tutor & @material scoping",
      "Document uploads & persistent session history",
      "Courses Hub, Pomodoro sessions & Quick Notes",
    ],
    cta: "Get started free",
    highlight: false,
    isPaid: false,
  },
  {
    id: "pro" as const,
    name: "Pro",
    price: "₦5,200",
    period: "/month",
    description: "The ultimate learning accelerator.",
    features: [
      "Faster AI response times & larger quotas",
      "More document uploads & past-question guides",
      "Voice tutoring & Quiz Arena access",
      "Priority processing",
    ],
    cta: "Upgrade to Pro",
    highlight: true,
    isPaid: true,
  },
  {
    id: "premium" as const,
    name: "Premium",
    price: "₦9,900",
    period: "/month",
    description: "For power users and heavy multi-course workloads.",
    features: [
      "Highest AI & document storage quota",
      "Priority realtime sync across devices",
      "Advanced learning analytics",
      "Priority support",
    ],
    cta: "Upgrade to Premium",
    highlight: false,
    isPaid: true,
  },
];

function PricingContent() {
  const searchParams = useSearchParams();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan>("pro");

  useEffect(() => {
    const upgrade = searchParams.get("upgrade");
    const plan = searchParams.get("plan") as Plan | null;
    if (upgrade === "true" || plan === "pro" || plan === "premium") {
      queueMicrotask(() => {
        setSelectedPlan(plan === "premium" ? "premium" : "pro");
        setModalOpen(true);
      });
    }
  }, [searchParams]);

  const handleUpgradeClick = (planId: Plan) => {
    setSelectedPlan(planId);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] text-[#141413]">
      <nav className="sticky top-0 z-40 border-b border-[#e5e2da] bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-[#5c5b57] hover:text-[#141413] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <LernaLogo href="/" size="sm" />
          <Link
            href="/chat"
            className={cn(buttonVariants({ variant: "brand", size: "sm", pill: true }))}
          >
            Open workspace
          </Link>
        </div>
      </nav>

      <section className="px-5 py-16 sm:py-24 text-center">
        <div className="mx-auto max-w-2xl">
          <span className="inline-block rounded-full border border-[#cfe5dd] bg-[#eaf4f1] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c4d]">
            Pricing
          </span>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#141413] leading-[1.08]">
            Simple, transparent pricing
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-[#5c5b57]">
            Start studying for free. Upgrade when you&apos;re ready to unlock higher quotas and faster processing.
          </p>
        </div>
      </section>

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col rounded-3xl border card-3d p-7",
                  plan.highlight && "border-[#0d5c4d] ring-1 ring-[#0d5c4d]/20"
                )}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#f5d90a] px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#141413] shadow-sm">
                    Most Popular
                  </div>
                )}

                <div className="mb-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf4f1] text-[#0d5c4d]">
                    {plan.id === "pro" ? (
                      <Zap className="h-4 w-4" />
                    ) : plan.id === "premium" ? (
                      <Star className="h-4 w-4" />
                    ) : (
                      <Shield className="h-4 w-4" />
                    )}
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#141413] mb-1">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-[#5c5b57] mb-5">{plan.description}</p>

                  <div className="mb-6 flex items-baseline gap-1">
                    <span className="font-editorial text-4xl font-normal tracking-tight text-[#141413] tabular-nums">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-sm text-[#5c5b57]">{plan.period}</span>
                    )}
                  </div>

                  <ul className="space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-[#454440]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0d5c4d]" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-5">
                  {plan.isPaid ? (
                    <button
                      type="button"
                      onClick={() => handleUpgradeClick(plan.id as Plan)}
                      className={cn(
                        buttonVariants({
                          variant: plan.highlight ? "brand" : "primary",
                          size: "lg",
                          pill: true,
                        }),
                        "w-full"
                      )}
                    >
                      {plan.cta}
                    </button>
                  ) : (
                    <Link
                      href="/chat"
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "lg", pill: true }),
                        "w-full"
                      )}
                    >
                      {plan.cta}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center gap-2 text-center">
            <p className="text-sm text-[#5c5b57]">
              No automated recurring charges. Manual bank transfer verification activates within 24 hours after payment confirmation.
            </p>
            <div className="mt-1 flex items-center gap-4 text-xs text-[#73716b]">
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#0d5c4d]" />
                Secure transfer
              </span>
              <span className="h-3 w-px bg-[#dcd8ce]" />
              <span className="flex items-center gap-1.5">
                <Image
                  src="/logos/m-logo.jpeg"
                  alt="Moniepoint"
                  width={14}
                  height={14}
                  className="rounded-full object-cover"
                />
                Moniepoint MFB
              </span>
              <span className="h-3 w-px bg-[#dcd8ce]" />
              <span>WhatsApp verified</span>
            </div>
          </div>
        </div>
      </section>

      <PaymentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultPlan={selectedPlan}
      />
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-[#0d5c4d] border-t-transparent animate-spin" />
        </div>
      }
    >
      <PricingContent />
    </Suspense>
  );
}
