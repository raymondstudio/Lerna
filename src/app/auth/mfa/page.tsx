import { redirect } from "next/navigation";
import { AdminApiError, requireAdminApi } from "@/lib/auth/require-admin-api";
import { sanitizeAuthReturnPath } from "@/lib/auth/return-path";
import { AuthShell } from "@/components/auth/auth-shell";
import { MfaForm } from "@/components/auth/mfa-form";

export const dynamic = "force-dynamic";

export default async function MfaPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  try {
    await requireAdminApi();
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) {
      redirect("/?auth=login&redirectTo=%2Fauth%2Fmfa");
    }
    if (error instanceof AdminApiError && error.status === 403) {
      redirect("/chat?error=unauthorized");
    }
    throw error;
  }

  const returnTo = sanitizeAuthReturnPath((await searchParams).next, "/admin");

  return (
    <AuthShell
      eyebrow="Admin Security"
      title="Verify your authenticator"
      description="An authenticator code is required for sensitive admin operations."
      panelTitle="Two-factor verification protects sensitive tools."
      panelDescription="Enter the six-digit code from your configured authenticator app to continue."
    >
      <MfaForm returnTo={returnTo} />
    </AuthShell>
  );
}
