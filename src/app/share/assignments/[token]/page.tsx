"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Sparkles,
  Lock,
  Loader2,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MathMarkdown } from "@/components/assignments/MathMarkdown";
import { PublicSignUpModal } from "@/components/assignments/PublicSignUpModal";
import type {
  AssignmentRecord,
  AssignmentMessageRecord,
} from "@/lib/repositories/assignments";

export default function PublicAssignmentPage() {
  const params = useParams();
  const token = params?.token as string;

  const [assignment, setAssignment] = useState<AssignmentRecord | null>(null);
  const [messages, setMessages] = useState<AssignmentMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`/api/assignments/public/${token}`);
        const data = await res.json();
        if (active && res.ok && data.success) {
          setAssignment(data.assignment);
          setMessages(data.messages || []);
        } else if (active) {
          setError(data.error?.message || "This assignment is not publicly available.");
        }
      } catch {
        if (active) setError("Could not load shared assignment.");
      } finally {
        if (active) setLoading(false);
      }
    }
    if (token) load();
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f5] flex flex-col items-center justify-center text-[#525d58] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#0d5c4d]" />
        <p className="text-sm">Loading shared assignment...</p>
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="min-h-screen bg-[#faf9f5] flex flex-col items-center justify-center p-6 text-center space-y-4 text-[#1c2321]">
        <div className="w-14 h-14 rounded-2xl bg-white border border-[#e3dfd5] flex items-center justify-center text-[#646e69]">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="font-heading text-xl font-bold text-[#1c2321]">Assignment Unavailable</h2>
        <p className="text-sm text-[#525d58] max-w-md">
          {error || "This link may have been revoked by the owner or has expired."}
        </p>
        <Button asChild variant="primary">
          <Link href="/">Explore Lerna AI</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f5] text-[#1c2321] flex flex-col">
      {/* ── Public Top Bar ────────────────────────────────────────── */}
      <header className="border-b border-[#e3dfd5] bg-white/95 backdrop-blur-md px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="font-heading text-lg font-bold text-[#1c2321] tracking-tight">
              Lerna<span className="text-[#0d5c4d]"> AI</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#faf9f5] text-[#525d58] border border-[#e3dfd5]">
              Shared Solution
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="outline" className="text-xs">
            <Link href="/?auth=login">Sign In</Link>
          </Button>
          <Button asChild size="sm" variant="primary" className="text-xs">
            <Link href="/?auth=signup">Sign Up Free</Link>
          </Button>
        </div>
      </header>

      {/* ── Main Content Area ──────────────────────────────────────── */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Assignment Metadata Card */}
        <div className="card-3d rounded-2xl border border-[#e3dfd5] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#e6f2ef] text-[#0d5c4d] border border-[#0d5c4d]/20">
                {assignment.courses?.code || "General"}
              </span>

              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#faf9f5] text-[#414a46] border border-[#e3dfd5]">
                {assignment.mode === "explain" ? "Explain Mode" : "Answer Mode"}
              </span>
            </div>

            <span className="text-xs text-[#646e69]">
              Read-only verified publication
            </span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1c2321] tracking-tight">
            {assignment.title}
          </h1>

          {assignment.description && (
            <p className="text-sm text-[#525d58] leading-relaxed">
              {assignment.description}
            </p>
          )}
        </div>

        {/* Solved Solutions Stream */}
        <div className="space-y-6">
          {messages
            .filter((m) => m.role === "assistant")
            .map((msg, index) => (
              <div
                key={msg.id}
                className="card-3d rounded-2xl border border-[#e3dfd5] bg-white p-6 sm:p-8 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#e3dfd5] pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#0d5c4d]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0d5c4d]">
                      {index === 0 ? "Complete Worked Solution" : "Tutor Clarification"}
                    </span>
                  </div>
                </div>

                <MathMarkdown content={msg.content} />
              </div>
            ))}
        </div>
      </main>

      {/* Dismissible Public Sign-Up Modal */}
      <PublicSignUpModal />
    </div>
  );
}
