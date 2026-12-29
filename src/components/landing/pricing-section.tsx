import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Free",
    tag: "Start free",
    price: "₦0",
    period: "",
    description: "Everything you need to upload notes, ask questions, and organize your first courses.",
    features: [
      "Cited AI tutor & @material scoping",
      "Document uploads & persistent session history",
      "Courses Hub, Pomodoro study timer & Quick Notes",
    ],
    cta: "Create free account",
    href: "/register",
    variant: "secondary" as const,
    featured: false,
  },
  {
    name: "Pro",
    tag: "Most Popular",
    price: "₦5,200",
    period: "/month",
    description: "Built for exam prep with faster responses, larger study quotas, and past-paper guides.",
    features: [
      "Higher daily AI, quiz & past-question guide quotas",
      "Priority document processing & faster responses",
      "Unlimited Quiz Arena rooms & voice tutoring support",
    ],
    cta: "Upgrade to Pro",
    href: "/pricing?plan=pro",
    variant: "brand" as const,
    featured: true,
  },
  {
    name: "Premium",
    tag: "Heavy Workload",
    price: "₦9,900",
    period: "/month",
    description: "For final-year students, researchers, and heavy multi-course workloads.",
    features: [
      "Highest monthly AI, storage & study-guide allowance",
      "Priority realtime sync across devices",
      "Detailed learning stats & priority support",
    ],
    cta: "Upgrade to Premium",
    href: "/pricing?plan=premium",
    variant: "primary" as const,
    featured: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="border-y border-[#e5e2da] bg-[#f7f6f2] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0d5c4d]">
            Simple Pricing
          </p>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#141413]">
            Start studying free, upgrade when exams ramp up
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 divide-y divide-[#dcd8ce] rounded-3xl border border-[#dcd8ce] bg-white lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col justify-between p-8 sm:p-9",
                plan.featured && "bg-[#faf9f5]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[#141413]">
                    {plan.name}
                  </h3>
                  <span
                    className={cn(
                      "rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      plan.featured
                        ? "bg-[#f5d90a] text-[#141413]"
                        : "bg-[#eaf4f1] text-[#0d5c4d]"
                    )}
                  >
                    {plan.tag}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#5c5b57]">
                  {plan.description}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-editorial text-5xl text-[#141413] tabular-nums">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-sm text-[#5c5b57]">{plan.period}</span>
                  )}
                </div>

                <ul className="mt-6 space-y-2.5 text-sm text-[#454440]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0d5c4d]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href={plan.href}
                  className={cn(
                    buttonVariants({ variant: plan.variant, size: "lg", pill: true }),
                    "w-full"
                  )}
                >
                  {plan.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
