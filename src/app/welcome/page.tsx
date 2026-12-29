"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import { ArrowRight, Clock, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#0d5c4d]" />
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5c5b57]">
            Loading your workspace…
          </p>
        </div>
      </div>
    );
  }

  function handleCompleteLater() {
    if (typeof window !== "undefined" && window.sessionStorage) {
      window.sessionStorage.setItem("onboarding_skipped", "true");
    }
    router.push("/chat");
    router.refresh();
  }

  function handlePersonalizeNow() {
    router.push("/onboarding");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f6f2] text-[#141413]">
      <header className="border-b border-[#e5e2da] bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <LernaLogo href="/" />
          <span className="rounded-full bg-[#eaf4f1] px-3 py-1 text-xs font-semibold text-[#0d5c4d]">
            Welcome
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, filter: "blur(6px)", y: 12 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md rounded-3xl border card-3d p-8 sm:p-10 text-center space-y-7"
        >
          <div className="flex justify-center">
            <LernaMascot size="xl" mood="celebrate" showStatusDot />
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0d5c4d]">
              Setup Launchpad
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#141413]">
              Welcome to Lerna AI
            </h1>
            <p className="text-sm leading-relaxed text-[#5c5b57]">
              We&apos;ll personalize your AI tutor, courses, and practice difficulty in less than one minute.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <Button
              onClick={handlePersonalizeNow}
              variant="brand"
              size="lg"
              pill
              className="w-full h-12"
            >
              Personalize Now
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleCompleteLater}
              variant="secondary"
              size="lg"
              pill
              className="w-full h-11 text-[#5c5b57]"
            >
              <Clock className="h-4 w-4" />
              Complete Later
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
