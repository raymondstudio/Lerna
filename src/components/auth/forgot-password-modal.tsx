"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordModal({
  onSwitchToLogin,
}: {
  onSwitchToLogin: () => void;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setMessage(null);

      const response = await fetch("/api/auth/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!response.ok) throw new Error("Recovery unavailable.");

      setMessage("If an account can receive recovery email, a link will arrive shortly. Check your inbox.");
    } catch {
      setError("We could not send recovery email right now. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="font-editorial text-2xl font-normal tracking-tight text-[#141413]">
          Reset Password
        </h2>
        <p className="text-sm text-[#5c5b57]">
          Enter your email address and we&apos;ll send you a recovery link to choose a new password.
        </p>
      </div>

      {message ? (
        <div className="space-y-4">
          <p className="rounded-xl border border-[#cfe5dd] bg-[#eaf4f1] px-4 py-3 text-sm text-[#0d5c4d]">
            {message}
          </p>
          <Button variant="primary" pill onClick={onSwitchToLogin} className="w-full h-11">
            Back to Sign In
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-email" className="block text-xs font-medium text-[#141413]">
              Email address
            </label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="you@university.edu"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <Button
              variant="secondary"
              pill
              type="button"
              onClick={onSwitchToLogin}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              pill
              className="flex-1"
              type="submit"
              loading={loading}
            >
              {loading ? "Sending…" : "Send Reset Link"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
