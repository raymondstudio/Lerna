"use client";

import { useState } from "react";
import { completePasswordRecovery, validRecoveryPassword } from "@/lib/auth/password-recovery";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!password.trim() || !confirmPassword.trim()) {
      setError("Please fill out both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!validRecoveryPassword(password)) {
      setError("Use at least 8 characters, including uppercase, lowercase, a number and a special character.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setMessage(null);

      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        throw new Error("Supabase is not configured.");
      }

      const result = await completePasswordRecovery(supabase, password);
      if (!result.signedOut) {
        setMessage("Password updated. Sign-out could not be confirmed. Close this page and sign in again.");
        return;
      }

      setMessage("Password updated. Sign in with your new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update your password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="font-editorial text-2xl font-normal tracking-tight text-[#141413]">
          Create New Password
        </h2>
        <p className="text-sm text-[#5c5b57]">
          Use 8 or more characters with uppercase, lowercase, a number and a special character.
        </p>
      </div>

      {message ? (
        <div className="space-y-4">
          <p
            role="status"
            className="rounded-xl border border-[#cfe5dd] bg-[#eaf4f1] px-4 py-3 text-sm text-[#0d5c4d]"
          >
            {message}
          </p>
          <Button variant="primary" pill onClick={onSuccess} className="w-full">
            Continue to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="block text-xs font-medium text-[#141413]">
              New password
            </label>
            <Input
              id="new-password"
              type="password"
              allowPasswordToggle
              autoComplete="new-password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="block text-xs font-medium text-[#141413]">
              Confirm new password
            </label>
            <Input
              id="confirm-password"
              type="password"
              allowPasswordToggle
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
              onClick={onClose}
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
              {loading ? "Updating…" : "Update Password"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
