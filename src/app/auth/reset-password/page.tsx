import { redirect } from "next/navigation";
import { AuthApiError, requireAuthenticatedUserApi } from "@/lib/auth/require-active-user-api";
import { AuthShell } from "@/components/auth/auth-shell";
import { RecoveryForm } from "@/components/auth/recovery-form";
import { cookies } from "next/headers";
import { assertRecoveryProof, RecoveryError, RECOVERY_PROOF_COOKIE } from "@/lib/auth/recovery-server";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  try {
    const { supabase } = await requireAuthenticatedUserApi();
    await assertRecoveryProof(supabase, (await cookies()).get(RECOVERY_PROOF_COOKIE)?.value);
  } catch (error) {
    if ((error instanceof AuthApiError || error instanceof RecoveryError) && error.status === 401) {
      redirect("/?auth=login&error=Recovery%20link%20invalid%20or%20expired.%20Request%20a%20new%20link.");
    }
    throw error;
  }

  return (
    <AuthShell
      eyebrow="Password Recovery"
      title="Reset your password"
      description="Choose a strong new password to regain access to your Lerna study workspace."
      panelTitle="Single-use verified password recovery."
      panelDescription="Your recovery proof is verified once and invalidated automatically after updating."
    >
      <section aria-label="Password recovery">
        <RecoveryForm />
      </section>
    </AuthShell>
  );
}
