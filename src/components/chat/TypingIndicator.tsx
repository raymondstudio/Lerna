"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LernaMascot } from "@/components/ui/lerna-mascot";

const THINKING_STAGES = [
  "Thinking…",
  "Reviewing your notes…",
  "Synthesizing explanation…",
  "Formatting response…",
];

export function TypingIndicator() {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % THINKING_STAGES.length);
    }, 2400);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
      className="my-2 flex w-full items-center gap-3"
    >
      <div className="hidden shrink-0 sm:block">
        <LernaMascot size="sm" mood="study" />
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-[#e6e3da] bg-white px-4 py-2.5 text-[#5c5b57] shadow-sm select-none">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0d5c4d] opacity-50" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0d5c4d]" />
        </span>

        <div className="flex h-5 items-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.span
              key={stageIndex}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="text-sm font-normal italic tracking-wide text-[#5c5b57]"
            >
              {THINKING_STAGES[stageIndex]}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
