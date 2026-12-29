import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";
import { Loader2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  // Secures page render behind server-side admin check
  await requireAdmin();

  return (
    <Suspense fallback={
      <div className="h-screen w-full flex items-center justify-center bg-[#faf9f5]">
        <Loader2 className="w-8 h-8 text-[#0d5c4d] animate-spin" />
      </div>
    }>
      <AdminDashboardShell />
    </Suspense>
  );
}
