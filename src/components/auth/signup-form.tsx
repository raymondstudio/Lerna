"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Loader2,
  Mail,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { sanitizeAuthReturnPath } from "@/lib/auth/return-path";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const PASSWORD_REQUIREMENTS = [
  { id: "length", label: "At least 8 characters", test: (pw: string) => pw.length >= 8 },
  { id: "upper", label: "Uppercase (A-Z)", test: (pw: string) => /[A-Z]/.test(pw) },
  { id: "lower", label: "Lowercase (a-z)", test: (pw: string) => /[a-z]/.test(pw) },
  { id: "number", label: "Number (0-9)", test: (pw: string) => /[0-9]/.test(pw) },
  { id: "special", label: "Special character", test: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
];

export function SignupForm({
  redirectTo = "/chat",
  initialErrorMessage,
  onSwitchToLogin,
  onNameChange,
}: {
  redirectTo?: string;
  initialErrorMessage?: string;
  onSwitchToLogin?: () => void;
  onNameChange?: (first: string, last: string) => void;
}) {
  const router = useRouter();
  const { signUp, ready, error: authError, signInWithProvider } = useAuth();
  const reduceMotion = useReducedMotion();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [showPromoFields, setShowPromoFields] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialErrorMessage ?? null);
  const [viewState, setViewState] = useState<"form" | "verification-sent" | "success">("form");

  const [resendCountdown, setResendCountdown] = useState(0);
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [resendMessage, setResendMessage] = useState("");

  const requirementsMetCount = PASSWORD_REQUIREMENTS.filter((req) => req.test(password)).length;
  const isPasswordValid = requirementsMetCount === PASSWORD_REQUIREMENTS.length;

  useEffect(() => {
    onNameChange?.(firstName, lastName);
  }, [firstName, lastName, onNameChange]);

  useEffect(() => {
    if (resendCountdown <= 0) return;
    const interval = setInterval(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCountdown]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      setError("First Name and Last Name are required.");
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!isPasswordValid) {
      setError("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!acceptTerms || !acceptPrivacy) {
      setError("You must accept both the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await signUp({
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        referralCode: referralCode.trim() || undefined,
        institutionInviteCode: inviteCode.trim() || undefined,
        acceptedTos: acceptTerms,
        acceptedPrivacy: acceptPrivacy,
      });

      if (result.needsEmailConfirmation) {
        setViewState("verification-sent");
      } else {
        setViewState("success");
        setTimeout(() => {
          router.push(sanitizeAuthReturnPath(redirectTo));
          router.refresh();
        }, 1600);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to sign up right now.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (resendCountdown > 0) return;
    try {
      setResendStatus("sending");
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase is not configured.");

      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: {
          emailRedirectTo: window.location.origin + "/auth/callback",
        },
      });

      if (resendError) throw resendError;

      setResendStatus("success");
      setResendMessage("Verification email resent successfully!");
      setResendCountdown(60);
    } catch (err) {
      setResendStatus("error");
      setResendMessage(err instanceof Error ? err.message : "Failed to resend. Please try again later.");
    }
  }

  if (viewState === "success") {
    return (
      <div className="space-y-5 py-8 text-center animate-blur-in">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf4f1] text-[#0d5c4d] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <Check className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-editorial text-3xl font-normal tracking-tight text-[#141413]">
            Account created
          </h2>
          <p className="mx-auto max-w-xs text-sm leading-relaxed text-[#5c5b57]">
            Welcome to Lerna AI. Opening your personalized study workspace…
          </p>
        </div>
      </div>
    );
  }

  if (viewState === "verification-sent") {
    return (
      <div className="space-y-6 py-4 animate-blur-in">
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf4f1] text-[#0d5c4d] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Mail className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h2 className="font-editorial text-3xl font-normal tracking-tight text-[#141413]">
              Verify your email
            </h2>
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#5c5b57]">
              We sent a verification link to <span className="font-semibold text-[#141413]">{email}</span>. Click the link to complete setup.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            pill
            className="w-full h-11"
            disabled={resendCountdown > 0 || resendStatus === "sending"}
            onClick={handleResendVerification}
          >
            {resendStatus === "sending" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Resending…
              </>
            ) : resendCountdown > 0 ? (
              `Resend in ${resendCountdown}s`
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Resend Verification Email
              </>
            )}
          </Button>

          {resendMessage && (
            <p
              className={cn(
                "text-center text-xs font-medium",
                resendStatus === "success" ? "text-[#0d5c4d]" : "text-rose-600"
              )}
            >
              {resendMessage}
            </p>
          )}

          <div className="flex items-center justify-center gap-4 pt-3 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setViewState("form");
                setError(null);
              }}
              className="flex items-center gap-1.5 py-2 text-[#5c5b57] hover:text-[#141413] transition-colors"
            >
              <ArrowLeft className="h-3 w-3" />
              Change email address
            </button>
            <span className="text-[#cfcbc0]">|</span>
            {onSwitchToLogin ? (
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="py-2 text-[#0d5c4d] hover:underline"
              >
                Go to Login
              </button>
            ) : (
              <a href="/login" className="py-2 text-[#0d5c4d] hover:underline">
                Go to Login
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isFormValid =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.trim().length > 0 &&
    isPasswordValid &&
    password === confirmPassword &&
    acceptTerms &&
    acceptPrivacy;

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="font-editorial text-2xl font-normal tracking-tight text-[#141413]">
          Create your study account
        </h2>
        <p className="text-sm text-[#5c5b57]">
          Already have an account?{" "}
          {onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-medium text-[#0d5c4d] hover:underline"
            >
              Log in
            </button>
          ) : (
            <a href="/login" className="font-medium text-[#0d5c4d] hover:underline">
              Log in
            </a>
          )}
        </p>
      </div>

      <div className="space-y-2.5">
        <Button
          type="button"
          variant="secondary"
          pill
          className="w-full h-10"
          disabled={loading || !ready}
          onClick={async () => {
            try {
              setLoading(true);
              await signInWithProvider?.("google", redirectTo);
            } catch (err) {
              setError(err instanceof Error ? err.message : String(err));
              setLoading(false);
            }
          }}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Continue with Google
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[#e5e2da]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-3 text-[#8c8a82]">or use email</span>
        </div>
      </div>

      <form className="space-y-3.5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="firstName" className="block text-xs font-medium text-[#141413]">
              First Name
            </label>
            <Input
              id="firstName"
              name="given-name"
              aria-label="First name"
              type="text"
              placeholder="Adaeze"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="lastName" className="block text-xs font-medium text-[#141413]">
              Last Name
            </label>
            <Input
              id="lastName"
              name="family-name"
              aria-label="Last name"
              type="text"
              placeholder="Nwosu"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="block text-xs font-medium text-[#141413]">
            Email Address
          </label>
          <Input
            id="email"
            name="email"
            aria-label="Email address"
            spellCheck={false}
            type="email"
            placeholder="adaeze@university.edu"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-medium text-[#141413]">
            Password
          </label>
          <Input
            id="password"
            name="password"
            aria-label="Password"
            type="password"
            allowPasswordToggle
            placeholder="Create a strong password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-[#f7f6f2] px-3.5 py-2.5">
            {PASSWORD_REQUIREMENTS.map((req) => {
              const met = req.test(password);
              return (
                <div key={req.id} className="flex items-center gap-1.5 text-[11px]">
                  {met ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0d5c4d]" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0 text-[#cfcbc0]" />
                  )}
                  <span className={cn(met ? "font-medium text-[#141413]" : "text-[#5c5b57]")}>
                    {req.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="confirmPassword" className="block text-xs font-medium text-[#141413]">
            Confirm Password
          </label>
          <Input
            id="confirmPassword"
            name="confirm-password"
            aria-label="Confirm password"
            type="password"
            allowPasswordToggle
            placeholder="Re-enter your password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            error={Boolean(confirmPassword && password !== confirmPassword)}
          />
          {confirmPassword && password !== confirmPassword && (
            <p className="text-xs text-rose-600">Passwords do not match.</p>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-[#e5e2da] bg-[#faf9f5]">
          <button
            type="button"
            onClick={() => setShowPromoFields(!showPromoFields)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[#5c5b57] hover:text-[#141413] transition-colors"
          >
            <span>Have a referral or institution invite code?</span>
            {showPromoFields ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <AnimatePresence initial={false}>
            {showPromoFields && (
              <motion.div
                initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.16 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-3 border-t border-[#e5e2da] px-3.5 pb-3.5 pt-2.5 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="referralCode" className="text-[10px] font-semibold uppercase tracking-wider text-[#73716b]">
                      Referral Code
                    </label>
                    <Input
                      id="referralCode"
                      type="text"
                      placeholder="REF-123"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="inviteCode" className="text-[10px] font-semibold uppercase tracking-wider text-[#73716b]">
                      Invite Code
                    </label>
                    <Input
                      id="inviteCode"
                      type="text"
                      placeholder="SCH-987"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-2 pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#5c5b57]">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#cfcbc0] accent-[#0d5c4d]"
            />
            <span>
              I agree to the{" "}
              <a href="/privacy-policy" className="font-medium text-[#141413] underline">
                Terms of Service
              </a>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#5c5b57]">
            <input
              type="checkbox"
              checked={acceptPrivacy}
              onChange={(e) => setAcceptPrivacy(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#cfcbc0] accent-[#0d5c4d]"
            />
            <span>
              I agree to the{" "}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-[#141413] underline">
                Privacy Policy
              </a>
            </span>
          </label>
        </div>

        {error || authError ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p className="font-medium leading-normal">{error ?? authError}</p>
          </div>
        ) : null}

        {!ready ? (
          <p className="text-center text-xs text-[#73716b]">Initializing auth client…</p>
        ) : (
          <Button
            variant="primary"
            size="lg"
            pill
            className="w-full"
            type="submit"
            loading={loading}
            disabled={!isFormValid}
          >
            {loading ? "Creating account…" : "Create Account"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        )}
      </form>
    </div>
  );
}
