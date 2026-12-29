import { Suspense } from "react";
import { requireUser } from "@/lib/auth/require-user";
import { Loader2 } from "lucide-react";
import { StudyWorkspace } from "@/components/chat/StudyWorkspace";

export default async function ChatPage() {
  await requireUser("/chat");

  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center bg-[#faf9f5]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0d5c4d]" />
        </div>
      }
    >
      <StudyWorkspace />
    </Suspense>
  );
}
