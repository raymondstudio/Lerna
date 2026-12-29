"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Swords,
  Users,
  Trophy,
  Timer,
  BookOpen,
  ArrowRight,
  Plus,
  Loader2,
  AlertCircle,
  History,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCourses } from "@/hooks/use-courses";
import { useArenaList } from "@/hooks/use-arena";

type Tab = "create" | "join" | "history";

export default function ArenaHubPage() {
  const router = useRouter();
  const { data: courses = [] } = useCourses();
  const { data: recentBattles = [], isLoading: loadingBattles } = useArenaList();

  const [activeTab, setActiveTab] = useState<Tab>("create");

  // Create Room State
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [durationMinutes, setDurationMinutes] = useState<number>(5);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Join Room State
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);

    try {
      const res = await fetch("/api/arena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourseId || undefined,
          count: questionCount,
          durationMinutes,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to create battle room.");
      }

      router.push(`/arena/${json.data.code}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Failed to create battle room.");
    } finally {
      setCreating(false);
    }
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCode.toUpperCase().trim();
    if (!clean) return;

    setJoining(true);
    setJoinError(null);

    try {
      const res = await fetch("/api/arena/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: clean }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Room not found or already completed.");
      }

      router.push(`/arena/${clean}`);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : "Could not join battle room.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#faf9f5] font-body text-[#1c2321]">
      {/* Header */}
      <div className="border-b border-[#e3dfd5] bg-white shrink-0 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#e6f2ef] flex items-center justify-center border border-[#0d5c4d]/20">
              <Swords className="h-5 w-5 text-[#0d5c4d]" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-none text-[#1c2321]">
                Quiz Arena
              </h1>
              <p className="text-xs text-[#646e69] mt-0.5">Live multiplayer study battles</p>
            </div>
          </div>

          <div className="flex bg-[#faf9f5] border border-[#e3dfd5] rounded-xl p-0.5">
            <button
              onClick={() => setActiveTab("create")}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === "create"
                  ? "bg-[#0d5c4d] text-white shadow-sm"
                  : "text-[#646e69] hover:text-[#1c2321]"
              }`}
            >
              Create Battle
            </button>
            <button
              onClick={() => setActiveTab("join")}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === "join"
                  ? "bg-[#0d5c4d] text-white shadow-sm"
                  : "text-[#646e69] hover:text-[#1c2321]"
              }`}
            >
              Join with Code
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === "history"
                  ? "bg-[#0d5c4d] text-white shadow-sm"
                  : "text-[#646e69] hover:text-[#1c2321]"
              }`}
            >
              <History size={12} />
              History
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <AnimatePresence mode="wait">
          {/* TAB 1: CREATE BATTLE */}
          {activeTab === "create" && (
            <motion.div
              key="create-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#1c2321] tracking-tight">Host a Study Showdown</h2>
                <p className="text-[#525d58] text-sm mt-1 leading-relaxed">
                  Generate a battle room code, pick your course curriculum, and challenge 2 to 4 classmates in a live quiz.
                </p>
              </div>

              <form onSubmit={handleCreateRoom} className="card-3d bg-white border border-[#e3dfd5] rounded-2xl p-6 space-y-6">
                {/* Select Course */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">
                    Target Course
                  </label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-3 text-sm text-[#1c2321] focus:outline-none focus:border-[#0d5c4d] focus:bg-white transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">— General Academic Knowledge —</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Question Count */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">
                    Number of Questions
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[3, 5, 10, 15].map((cnt) => (
                      <button
                        type="button"
                        key={cnt}
                        onClick={() => setQuestionCount(cnt)}
                        className={`flex items-center justify-center py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          questionCount === cnt
                            ? "bg-[#e6f2ef] border-[#0d5c4d] text-[#0d5c4d]"
                            : "bg-[#faf9f5] border-[#e3dfd5] text-[#525d58] hover:text-[#1c2321] hover:border-[#0d5c4d]/30"
                        }`}
                      >
                        {cnt} Questions
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">
                    Time Limit
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[2, 3, 5, 10].map((mins) => (
                      <button
                        type="button"
                        key={mins}
                        onClick={() => setDurationMinutes(mins)}
                        className={`flex items-center justify-center py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          durationMinutes === mins
                            ? "bg-[#e6f2ef] border-[#0d5c4d] text-[#0d5c4d]"
                            : "bg-[#faf9f5] border-[#e3dfd5] text-[#525d58] hover:text-[#1c2321] hover:border-[#0d5c4d]/30"
                        }`}
                      >
                        {mins} Minutes
                      </button>
                    ))}
                  </div>
                </div>

                {createError && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{createError}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={creating}
                  variant="primary"
                  className="w-full text-sm py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {creating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Battle Room…
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Create Room & Launch Lobby
                    </>
                  )}
                </Button>
              </form>
            </motion.div>
          )}

          {/* TAB 2: JOIN WITH CODE */}
          {activeTab === "join" && (
            <motion.div
              key="join-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#1c2321] tracking-tight">Enter Room Code</h2>
                <p className="text-[#525d58] text-sm mt-1 leading-relaxed">
                  Enter the 6-character room code shared by your study partner or host.
                </p>
              </div>

              <form onSubmit={handleJoinRoom} className="card-3d bg-white border border-[#e3dfd5] rounded-2xl p-6 space-y-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-[#525d58] uppercase tracking-wider">
                    Room Code
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="e.g. K9X2P4"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="w-full bg-[#faf9f5] border border-[#e3dfd5] rounded-xl px-4 py-3.5 text-center font-mono text-lg tracking-widest text-[#1c2321] placeholder-[#828c87] focus:outline-none focus:border-[#0d5c4d] focus:bg-white transition-colors"
                  />
                </div>

                {joinError && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{joinError}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={joining || !joinCode.trim()}
                  variant="primary"
                  className="w-full text-sm py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {joining ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Entering Room…
                    </>
                  ) : (
                    <>
                      <span>Enter Battle Lobby</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </motion.div>
          )}

          {/* TAB 3: BATTLE HISTORY */}
          {activeTab === "history" && (
            <motion.div
              key="history-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#1c2321] tracking-tight">Your Battle History</h2>
                <p className="text-[#525d58] text-sm mt-1 leading-relaxed">
                  Past multiplayer battles and results.
                </p>
              </div>

              {loadingBattles ? (
                <div className="card-3d bg-white border border-[#e3dfd5] rounded-2xl p-12 text-center text-[#646e69] text-xs flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0d5c4d]" />
                  Loading battle history…
                </div>
              ) : recentBattles.length === 0 ? (
                <div className="card-3d bg-white border border-[#e3dfd5] rounded-2xl p-12 text-center text-[#646e69] text-xs">
                  No battles found. Host or join a battle to see results here!
                </div>
              ) : (
                <div className="space-y-2">
                  {recentBattles.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => router.push(`/arena/${b.code}`)}
                      className="card-3d bg-white border border-[#e3dfd5] hover:border-[#0d5c4d]/30 rounded-xl p-4 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-[#faf9f5] border border-[#e3dfd5] flex items-center justify-center text-[#1c2321] font-mono text-xs font-bold">
                          {b.code}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#1c2321]">{b.title}</p>
                          <p className="text-xs text-[#646e69]">
                            {b.questionCount} Questions • {Math.round(b.durationSeconds / 60)}m
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                            b.status === "completed"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : b.status === "in_progress"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-[#e6f2ef] text-[#0d5c4d] border border-[#0d5c4d]/20"
                          }`}
                        >
                          {b.status}
                        </span>
                        <ArrowRight className="h-4 w-4 text-[#646e69]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
