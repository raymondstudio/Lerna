import { UploadWorkspace } from "@/components/upload/UploadWorkspace";
import { requireUser } from "@/lib/auth/require-user";

export const dynamic = "force-dynamic";

export default async function MaterialsPage() {
  await requireUser("/materials");

  return (
    <main className="flex h-screen w-full bg-[#faf9f5] text-[#1c2321] overflow-hidden font-body p-4 sm:p-6">
      <UploadWorkspace />
    </main>
  );
}
