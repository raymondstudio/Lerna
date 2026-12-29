"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { sanitizeAuthReturnPath } from "@/lib/auth/return-path";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm({
  redirectTo = "/chat",
  initialErrorMessage,
  initialSuccessMessage,
  onSwitchToSignup,
  onSwitchToForgot,
}: {
  redirectTo?: string;
  initialErrorMessage?: string;
  initialSuccessMessage?: string;
  onSwitchToSignup?: () => void;
  onSwitchToForgot?: () => void;
}) {
  const router = useRouter();
  const { signIn, ready, error: authError, signInWithProvider } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialErrorMessage ?? null);
  const [successMessage, setSuccessMessage] = useState<string | null>(initialSuccessMessage ?? null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      await signIn({ email: email.trim(), password });
      router.push(sanitizeAuthReturnPath(redirectTo));
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="font-editorial text-2xl font-normal tracking-tight text-[#141413]">
          Welcome back.
        </h2>
        <p className="text-sm text-[#5c5b57]">
          Sign in to open your study sessions, guides, and courses.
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
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Sign in with Google
        </Button>
        <p className="px-1 text-center text-[11px] leading-relaxed text-[#73716b]">
          Continuing with Google shares your name, email, and avatar to secure your study workspace.{" "}
          <a href="/privacy-policy" className="underline hover:text-[#141413]">
            Privacy Policy
          </a>
          .
        </p>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[#e5e2da]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-3 text-[#8c8a82]">or continue with email</span>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-medium text-[#141413]">
            Email address
          </label>
          <Input
            id="email"
            name="email"
            aria-label="Email address"
            spellCheck={false}
            type="email"
            placeholder="you@university.edu"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-xs font-medium text-[#141413]">
              Password
            </label>
            {onSwitchToForgot ? (
              <button
                type="button"
                onClick={onSwitchToForgot}
                className="text-xs font-medium text-[#0d5c4d] hover:underline"
              >
                Forgot Password?
              </button>
            ) : (
              <a href="/forgot-password" className="text-xs font-medium text-[#0d5c4d] hover:underline">
                Forgot Password?
              </a>
            )}
          </div>
          <Input
            id="password"
            name="password"
            aria-label="Password"
            type="password"
            allowPasswordToggle
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {successMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#cfe5dd] bg-[#eaf4f1] px-4 py-3 text-sm text-[#0d5c4d]"
          >
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{successMessage}</span>
          </div>
        ) : null}

        {error || authError ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error ?? authError}
          </p>
        ) : null}

        {!ready ? <p className="text-sm text-[#73716b]">Initializing…</p> : null}

        <Button
          variant="primary"
          size="lg"
          pill
          className="w-full"
          type="submit"
          loading={loading}
          disabled={!ready}
        >
          {loading ? "Signing in…" : "Continue with Email"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>

        <p className="pt-2 text-center text-sm text-[#5c5b57]">
          No account yet?{" "}
          {onSwitchToSignup ? (
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="font-medium text-[#0d5c4d] hover:underline"
            >
              Create free account
            </button>
          ) : (
            <a href="/register" className="font-medium text-[#0d5c4d] hover:underline">
              Create free account
            </a>
          )}
        </p>
      </form>
    </div>
  );
}
