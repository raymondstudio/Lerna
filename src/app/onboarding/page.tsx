"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { LernaLogo } from "@/components/ui/lerna-logo";
import { LernaMascot } from "@/components/ui/lerna-mascot";
import {
  SvgRoleEducator,
  SvgRoleProfessional,
  SvgRoleResearcher,
  SvgRoleStudent,
} from "@/components/brand/custom-svgs";
import { useAuth } from "@/hooks/use-auth";
import {
  ONBOARDING_ACCOUNT_TYPES,
  onboardingDraftSchema,
  type OnboardingAccountType,
} from "@/lib/onboarding";
import { cn } from "@/lib/utils";

type InstitutionResult = {
  id: string;
  name: string;
  short_name: string | null;
  country: string;
  state: string | null;
  city: string | null;
  institution_type: string;
  is_verified: boolean;
};

type FormState = {
  accountType: OnboardingAccountType | "";
  institution: string;
  institutionId: string;
  institutionType: string;
  faculty: string;
  department: string;
  studyLevel: string;
  company: string;
  occupation: string;
  industry: string;
  field: string;
  studyGoals: string[];
  interests: string[];
};

const INITIAL_FORM: FormState = {
  accountType: "",
  institution: "",
  institutionId: "",
  institutionType: "University",
  faculty: "",
  department: "",
  studyLevel: "",
  company: "",
  occupation: "",
  industry: "",
  field: "",
  studyGoals: [],
  interests: [],
};

const GOALS = [
  "Prepare for Exams",
  "Complete Assignments",
  "Understand Difficult Topics",
  "Research",
  "Daily Learning",
  "Professional Skills",
];

const FACULTIES = [
  "Science",
  "Engineering",
  "Computing",
  "Arts",
  "Business",
  "Law",
  "Medicine",
  "Education",
  "Social Sciences",
];

const DEPARTMENTS = [
  "Computer Science",
  "Software Engineering",
  "Medicine & Healthcare",
  "Engineering & Technology",
  "Law & Legal Studies",
  "Accounting & Finance",
  "Architecture & Design",
  "Business Administration & Economics",
  "Biological & Chemical Sciences",
  "Humanities & Arts",
];

const ROLE_COPY: Record<OnboardingAccountType, { label: string; description: string }> = {
  Student: {
    label: "Student",
    description: "School, university, postgraduate, or independent coursework",
  },
  Teacher: {
    label: "Teacher / Educator",
    description: "Teacher, lecturer, tutor, trainer, or course facilitator",
  },
  Professional: {
    label: "Professional",
    description: "Career development, certifications, or workplace learning",
  },
  Researcher: {
    label: "Researcher",
    description: "Academic, industry, or independent research",
  },
  Other: {
    label: "Other / Independent learner",
    description: "Exploring a subject outside the roles above",
  },
};

function RoleIcon({ role }: { role: OnboardingAccountType }) {
  if (role === "Student") return <SvgRoleStudent className="h-10 w-10 shrink-0" />;
  if (role === "Teacher") return <SvgRoleEducator className="h-10 w-10 shrink-0" />;
  if (role === "Professional") return <SvgRoleProfessional className="h-10 w-10 shrink-0" />;
  return <SvgRoleResearcher className="h-10 w-10 shrink-0" />;
}

function splitList(value: string) {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

function optionalLabel(label: string) {
  return (
    <>
      {label} <span className="font-normal normal-case tracking-normal text-[#8c8a82]">(optional)</span>
    </>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading, refreshProfile } = useAuth();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState<InstitutionResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const setSearchQuery = (value: string) => {
    setSearchValue(value);
    if (value.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      setSearchError(null);
    }
  };
  const headingRef = useRef<HTMLHeadingElement>(null);

  const storageKey = user ? `lerna:onboarding-draft:${user.id}` : null;
  const accountType = form.accountType;
  const isInstitutionRole =
    accountType === "Student" || accountType === "Teacher" || accountType === "Researcher";

  const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [loading, router, user]);

  useEffect(() => {
    if (!user || !storageKey) return;

    let cancelled = false;
    void (async () => {
      let serverDraft: Partial<FormState> = {};
      try {
        const response = await fetch("/api/account/onboarding", { cache: "no-store" });
        const payload: unknown = await response.json();
        if (
          response.ok &&
          payload &&
          typeof payload === "object" &&
          "data" in payload &&
          payload.data &&
          typeof payload.data === "object"
        ) {
          serverDraft = payload.data as Partial<FormState>;
        }
      } catch (error) {
        console.warn("[onboarding] Unable to load saved profile", error);
      }

      let localDraft: Record<string, unknown> = {};
      try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored) {
          const parsed = onboardingDraftSchema.safeParse(JSON.parse(stored));
          if (parsed.success) {
            localDraft = Object.fromEntries(
              Object.entries(parsed.data).filter(([, value]) => value !== undefined),
            );
          }
        }
      } catch (error) {
        console.warn("[onboarding] Ignoring invalid local draft", error);
      }

      if (cancelled) return;
      const merged = { ...INITIAL_FORM, ...serverDraft, ...localDraft } as FormState;
      setForm(merged);
      if (typeof localDraft.step === "number") setStep(localDraft.step);
      setHydrated(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey, user]);

  useEffect(() => {
    if (!hydrated || !storageKey) return;
    window.localStorage.setItem(storageKey, JSON.stringify({ ...form, step }));
  }, [form, hydrated, step, storageKey]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (!isInstitutionRole || searchQuery.trim().length < 2) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const params = new URLSearchParams({
          query: searchQuery.trim(),
          limit: "20",
        });
        const response = await fetch(`/api/institutions/search?${params}`, {
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        if (!response.ok) throw new Error("Search request failed");
        if (
          payload &&
          typeof payload === "object" &&
          "data" in payload &&
          Array.isArray(payload.data)
        ) {
          setSearchResults(payload.data as InstitutionResult[]);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("[onboarding] Institution search failed", error);
          setSearchError("Institution search is unavailable. You can still use the name you typed.");
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [isInstitutionRole, searchQuery]);

  const canContinue = step !== 2 || Boolean(accountType);

  const summary = useMemo(() => {
    return [
      form.institution,
      form.company,
      form.faculty,
      form.department,
      form.field,
      form.occupation,
      form.industry,
      form.studyLevel,
    ].filter(Boolean);
  }, [form]);

  function toggleGoal(goal: string) {
    setForm((current) => ({
      ...current,
      studyGoals: current.studyGoals.includes(goal)
        ? current.studyGoals.filter((item) => item !== goal)
        : [...current.studyGoals, goal],
    }));
  }

  function selectInstitution(institution: InstitutionResult) {
    setForm((current) => ({
      ...current,
      institution: institution.name,
      institutionId: institution.id,
      institutionType: institution.institution_type,
    }));
    setSearchQuery("");
    setSearchResults([]);
  }

  function useTypedInstitution() {
    const value = searchQuery.trim();
    if (!value) return;
    setForm((current) => ({
      ...current,
      institution: value,
      institutionId: "",
      institutionType: "Other",
    }));
    setSearchQuery("");
    setSearchResults([]);
  }

  async function handleFinish() {
    if (!user || !accountType || saving) return;
    setSaving(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/account/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload: { success?: boolean; error?: string } = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || "We could not save your profile. Please try again.");
      }

      if (storageKey) window.localStorage.removeItem(storageKey);
      window.sessionStorage.removeItem("onboarding_skipped");
      await refreshProfile();
      router.replace("/chat");
      router.refresh();
    } catch (error) {
      console.error("[onboarding] Save failed", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We could not save your profile. Your progress is still available, so please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading || !user || !hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#f7f6f2]">
        <Loader2 className="h-8 w-8 animate-spin text-[#0d5c4d]" aria-label="Loading onboarding" />
      </div>
    );
  }

  const slideVariants = {
    hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 },
    visible: { opacity: 1, x: 0, transition: { duration: reduceMotion ? 0 : 0.22 } },
    exit: reduceMotion ? { opacity: 0 } : { opacity: 0, x: -18, transition: { duration: reduceMotion ? 0 : 0.16 } },
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#f7f6f2] text-[#141413]">
      <header className="border-b border-[#e5e2da] bg-white px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <LernaLogo href="/" size="sm" />
          <div className="flex items-center gap-3 text-xs font-mono text-[#5c5b57]">
            <span>Step {step} of 6</span>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto flex min-h-[calc(100dvh-10rem)] w-full max-w-xl flex-col">
          <div className="mb-8 space-y-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-[#e5e2da]">
              <motion.div
                className="h-full rounded-full bg-[#0d5c4d]"
                animate={{ width: `${(step / 6) * 100}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.25 }}
              />
            </div>
            {errorMessage ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
              >
                {errorMessage}
              </div>
            ) : null}
          </div>

          <div className="flex flex-1 items-center py-2">
            <div className="w-full rounded-3xl border card-3d p-6 sm:p-9">
              <AnimatePresence mode="wait">
                <motion.section
                  key={step}
                  variants={slideVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="w-full"
                  aria-labelledby="onboarding-heading"
                >
                  {step === 1 ? (
                    <div className="space-y-6 text-center">
                      <div className="flex justify-center">
                        <LernaMascot size="xl" mood="study" showStatusDot />
                      </div>
                      <div className="space-y-2">
                        <h1
                          id="onboarding-heading"
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#141413] outline-none"
                        >
                          Welcome to Lerna AI
                        </h1>
                        <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#5c5b57]">
                          Tell us only what you are comfortable sharing. Everything except your role is optional and editable later.
                        </p>
                      </div>
                      <Button
                        onClick={() => setStep(2)}
                        variant="brand"
                        size="lg"
                        pill
                        className="w-full max-w-xs h-12"
                      >
                        Get started
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="space-y-6">
                      <div className="space-y-1.5 text-center">
                        <h1
                          id="onboarding-heading"
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-editorial text-2xl sm:text-3xl font-normal text-[#141413] outline-none"
                        >
                          What best describes you?
                        </h1>
                        <p className="text-xs text-[#5c5b57]">
                          This is the only required personalization choice.
                        </p>
                      </div>
                      <div className="grid gap-3">
                        {ONBOARDING_ACCOUNT_TYPES.map((role) => {
                          const active = accountType === role;
                          return (
                            <button
                              key={role}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setField("accountType", role)}
                              className={cn(
                                "flex min-h-16 items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30",
                                active
                                  ? "border-[#0d5c4d] bg-[#eaf4f1]/65 text-[#141413] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                                  : "border-[#e5e2da] bg-[#faf9f5] text-[#141413] hover:border-[#cfcbc0] hover:bg-white"
                              )}
                            >
                              <span className="flex items-center gap-3.5 min-w-0">
                                <RoleIcon role={role} />
                                <span className="min-w-0">
                                  <span className="block text-sm font-semibold">{ROLE_COPY[role].label}</span>
                                  <span className="mt-0.5 block text-xs text-[#5c5b57]">
                                    {ROLE_COPY[role].description}
                                  </span>
                                </span>
                              </span>
                              {active ? (
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0d5c4d] text-white">
                                  <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div className="space-y-6">
                      <div className="space-y-1.5 text-center">
                        <h1
                          id="onboarding-heading"
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-editorial text-2xl sm:text-3xl font-normal text-[#141413] outline-none"
                        >
                          {isInstitutionRole
                            ? "Your institution"
                            : accountType === "Professional"
                              ? "Your work context"
                              : "Your learning context"}
                        </h1>
                        <p className="text-xs text-[#5c5b57]">Skip anything you prefer not to share.</p>
                      </div>

                      {isInstitutionRole ? (
                        <div className="space-y-4">
                          <label className="block space-y-1.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c5b57]">
                              {optionalLabel("Institution")}
                            </span>
                            <span className="relative block">
                              <Search
                                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8a82]"
                                aria-hidden="true"
                              />
                              <input
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                placeholder="Search or type any institution"
                                className="h-11 w-full rounded-xl border border-[#e2dfd7] bg-white pl-10 pr-4 text-sm text-[#141413] outline-none placeholder:text-[#9c9a92] focus:border-[#0d5c4d] focus:ring-2 focus:ring-[#0d5c4d]/20"
                              />
                            </span>
                          </label>

                          {isSearching ? (
                            <div className="flex justify-center py-5">
                              <Loader2 className="h-5 w-5 animate-spin text-[#0d5c4d]" />
                            </div>
                          ) : null}

                          {searchQuery.trim().length >= 2 && !isSearching ? (
                            <div className="max-h-[min(18rem,40dvh)] overflow-y-auto overscroll-contain rounded-xl border border-[#e2dfd7] bg-white shadow-sm">
                              {searchResults.map((institution) => (
                                <button
                                  key={institution.id}
                                  type="button"
                                  onClick={() => selectInstitution(institution)}
                                  className="flex w-full items-start gap-3 border-b border-[#efece6] px-4 py-3 text-left last:border-b-0 hover:bg-[#faf9f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d5c4d]"
                                >
                                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#0d5c4d]" />
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-[#141413]">
                                      {institution.name}
                                      {institution.short_name ? ` (${institution.short_name})` : ""}
                                    </span>
                                    <span className="block text-xs text-[#5c5b57]">
                                      {[institution.city, institution.state, institution.country]
                                        .filter(Boolean)
                                        .join(", ")}
                                    </span>
                                  </span>
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={useTypedInstitution}
                                className="w-full px-4 py-3 text-left text-sm font-semibold text-[#0d5c4d] hover:bg-[#eaf4f1]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d5c4d]"
                              >
                                Use “{searchQuery.trim()}” as entered
                              </button>
                            </div>
                          ) : null}

                          {searchError ? (
                            <p className="text-xs text-amber-700" role="status">
                              {searchError}
                            </p>
                          ) : null}

                          {form.institution ? (
                            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#cfe5dd] bg-[#eaf4f1] p-3.5">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#0d5c4d]">
                                  Selected institution
                                </span>
                                <span className="block truncate text-sm font-bold text-[#141413]">
                                  {form.institution}
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="secondary"
                                size="xs"
                                pill
                                onClick={() =>
                                  setForm((current) => ({ ...current, institution: "", institutionId: "" }))
                                }
                              >
                                Clear
                              </Button>
                            </div>
                          ) : null}
                        </div>
                      ) : accountType === "Professional" ? (
                        <div className="grid gap-4">
                          <TextField
                            label="Company or organization"
                            value={form.company}
                            onChange={(value) => setField("company", value)}
                          />
                          <TextField
                            label="Industry"
                            value={form.industry}
                            onChange={(value) => setField("industry", value)}
                          />
                          <TextField
                            label="Role or occupation"
                            value={form.occupation}
                            onChange={(value) => setField("occupation", value)}
                          />
                        </div>
                      ) : (
                        <div className="grid gap-4">
                          <TextField
                            label="Occupation or current role"
                            value={form.occupation}
                            onChange={(value) => setField("occupation", value)}
                          />
                          <TextField
                            label="Area of interest"
                            value={form.field}
                            onChange={(value) => setField("field", value)}
                          />
                        </div>
                      )}
                    </div>
                  ) : null}

                  {step === 4 ? (
                    <div className="space-y-6">
                      <div className="space-y-1.5 text-center">
                        <h1
                          id="onboarding-heading"
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-editorial text-2xl sm:text-3xl font-normal text-[#141413] outline-none"
                        >
                          {accountType === "Student"
                            ? "Your course of study"
                            : accountType === "Teacher"
                              ? "Your teaching context"
                              : accountType === "Researcher"
                                ? "Your research context"
                                : "Your current focus"}
                        </h1>
                        <p className="text-xs text-[#5c5b57]">
                          These details are optional and help tune examples and difficulty.
                        </p>
                      </div>

                      {accountType === "Student" ? (
                        <div className="space-y-5">
                          <ChoiceField
                            label="Faculty or school"
                            options={FACULTIES}
                            value={form.faculty}
                            onChange={(value) => setField("faculty", value)}
                            placeholder="e.g. School of Computing"
                          />
                          <ChoiceField
                            label="Department or program"
                            options={DEPARTMENTS}
                            value={form.department}
                            onChange={(value) => setField("department", value)}
                            placeholder="e.g. Software Engineering"
                          />
                        </div>
                      ) : (
                        <div className="grid gap-4">
                          <TextField
                            label={
                              accountType === "Teacher"
                                ? "Subject or discipline"
                                : accountType === "Researcher"
                                  ? "Research field"
                                  : "Learning focus"
                            }
                            value={form.field}
                            onChange={(value) => setField("field", value)}
                          />
                          {accountType === "Teacher" ? (
                            <TextField
                              label="Role"
                              value={form.occupation}
                              onChange={(value) => setField("occupation", value)}
                            />
                          ) : null}
                          <TextField
                            label={
                              accountType === "Teacher"
                                ? "Teaching level"
                                : accountType === "Researcher"
                                  ? "Research stage"
                                  : "Current skill level"
                            }
                            value={form.studyLevel}
                            onChange={(value) => setField("studyLevel", value)}
                          />
                          {accountType === "Researcher" ? (
                            <TextField
                              label="Research interests (comma separated)"
                              value={form.interests.join(", ")}
                              onChange={(value) => setField("interests", splitList(value))}
                            />
                          ) : null}
                        </div>
                      )}
                    </div>
                  ) : null}

                  {step === 5 ? (
                    <div className="space-y-6">
                      <div className="space-y-1.5 text-center">
                        <h1
                          id="onboarding-heading"
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-editorial text-2xl sm:text-3xl font-normal text-[#141413] outline-none"
                        >
                          Learning goals
                        </h1>
                        <p className="text-xs text-[#5c5b57]">
                          Choose any that help. You can also leave this blank.
                        </p>
                      </div>

                      {accountType === "Student" ? (
                        <TextField
                          label="Study level"
                          value={form.studyLevel}
                          onChange={(value) => setField("studyLevel", value)}
                        />
                      ) : null}

                      <div className="grid gap-2 sm:grid-cols-2">
                        {GOALS.map((goal) => {
                          const active = form.studyGoals.includes(goal);
                          return (
                            <button
                              key={goal}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleGoal(goal)}
                              className={cn(
                                "flex min-h-12 items-center justify-between rounded-xl border p-3 text-left text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30",
                                active
                                  ? "border-[#0d5c4d] bg-[#eaf4f1] text-[#0d5c4d]"
                                  : "border-[#e5e2da] bg-[#faf9f5] text-[#5c5b57] hover:text-[#141413]"
                              )}
                            >
                              {goal}
                              {active ? <Check className="h-4 w-4 text-[#0d5c4d]" aria-hidden="true" /> : null}
                            </button>
                          );
                        })}
                      </div>
                      <TextField
                        label="Other goals (comma separated)"
                        value={form.studyGoals.filter((goal) => !GOALS.includes(goal)).join(", ")}
                        onChange={(value) => {
                          const selectedDefaults = form.studyGoals.filter((goal) => GOALS.includes(goal));
                          setField("studyGoals", [...selectedDefaults, ...splitList(value)]);
                        }}
                      />
                    </div>
                  ) : null}

                  {step === 6 ? (
                    <div className="space-y-6 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#cfe5dd] bg-[#eaf4f1] text-[#0d5c4d]">
                        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                      </div>
                      <div className="space-y-2">
                        <h1
                          id="onboarding-heading"
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-editorial text-3xl font-normal tracking-tight text-[#141413] outline-none"
                        >
                          Ready to save
                        </h1>
                        <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#5c5b57]">
                          Your role is{" "}
                          <span className="font-semibold text-[#141413]">
                            {accountType ? ROLE_COPY[accountType].label : ""}
                          </span>
                          .
                          {summary.length > 0
                            ? ` We’ll also use ${summary.length} optional profile detail${summary.length === 1 ? "" : "s"}.`
                            : " No optional details will be stored."}
                        </p>
                      </div>
                      <Button
                        onClick={() => void handleFinish()}
                        disabled={saving}
                        variant="brand"
                        size="lg"
                        pill
                        className="w-full max-w-xs h-12"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Saving profile…
                          </>
                        ) : (
                          "Save and continue"
                        )}
                      </Button>
                    </div>
                  ) : null}
                </motion.section>
              </AnimatePresence>
            </div>
          </div>

          {step > 1 && step < 6 ? (
            <div className="mt-6 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                pill
                onClick={() => setStep((current) => Math.max(1, current - 1))}
                className="h-10 px-4 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </Button>
              <div className="flex items-center gap-2">
                {step > 2 ? (
                  <Button
                    variant="ghost"
                    pill
                    onClick={() => {
                      window.sessionStorage.setItem("onboarding_skipped", "true");
                      router.push("/chat");
                    }}
                    className="h-10 px-4 text-xs"
                  >
                    Complete later
                  </Button>
                ) : null}
                <Button
                  variant="brand"
                  pill
                  onClick={() => setStep((current) => Math.min(6, current + 1))}
                  disabled={!canContinue}
                  className="h-10 px-6 text-xs"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c5b57]">
        {optionalLabel(label)}
      </span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-[#e2dfd7] bg-white px-4 text-sm text-[#141413] outline-none placeholder:text-[#9c9a92] focus:border-[#0d5c4d] focus:ring-2 focus:ring-[#0d5c4d]/20"
      />
    </label>
  );
}

function ChoiceField({
  label,
  options,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-[11px] font-semibold uppercase tracking-wider text-[#5c5b57]">
        {optionalLabel(label)}
      </legend>
      <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto pr-1">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(value === option ? "" : option)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30",
              value === option
                ? "border-[#0d5c4d] bg-[#eaf4f1] text-[#0d5c4d]"
                : "border-[#e2dfd7] bg-[#faf9f5] text-[#5c5b57] hover:text-[#141413]"
            )}
          >
            {option}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-[#e2dfd7] bg-white px-4 text-sm text-[#141413] outline-none placeholder:text-[#9c9a92] focus:border-[#0d5c4d] focus:ring-2 focus:ring-[#0d5c4d]/20"
      />
    </fieldset>
  );
}
