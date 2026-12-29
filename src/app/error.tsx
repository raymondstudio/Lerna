"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] global error boundary", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f6f2] text-[#141413]">
        <div className="flex min-h-screen items-center justify-center px-6 py-16">
          <div className="max-w-lg rounded-3xl border border-[#e5e2da] bg-white p-8 text-center shadow-[0_24px_60px_-15px_rgba(20,20,19,0.12)]">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0d5c4d]">Lerna AI</p>
            <h1 className="mt-4 font-editorial text-3xl font-normal text-[#141413]">Something went wrong.</h1>
            <p className="mt-3 text-sm leading-7 text-[#5c5b57]">
              The app hit an unexpected runtime error. Your data is safe, and you can retry immediately.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={reset}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-tactile-brand"
              >
                Try again
              </button>
              <Link
                href="/"
                className="rounded-full px-5 py-2.5 text-sm font-medium text-[#141413] btn-tactile-white"
              >
                Go home
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
