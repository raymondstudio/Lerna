"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ChatError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[chat] route error boundary", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#faf9f5] px-4 py-10">
      <div className="max-w-xl rounded-3xl border border-[#e5e2da] bg-white p-8 text-center shadow-[0_24px_60px_-15px_rgba(20,20,19,0.12)]">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0d5c4d]">Chat error</p>
        <h2 className="mt-4 font-editorial text-3xl font-normal text-[#141413]">The chat view crashed.</h2>
        <p className="mt-3 text-sm leading-7 text-[#5c5b57]">
          This fallback keeps the app usable instead of showing a blank recovery screen. Try reloading the chat view or returning home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={reset}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-tactile-brand"
          >
            Retry chat
          </button>
          <Link
            href="/"
            className="rounded-full px-5 py-2.5 text-sm font-medium text-[#141413] btn-tactile-white"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
