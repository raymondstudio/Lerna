"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboard } from "@/context/dashboard-context";
import { Loader2 } from "lucide-react";

export default function AccountRedirectPage() {
  const router = useRouter();
  const { openSettings } = useDashboard();

  useEffect(() => {
    openSettings("account");
    router.replace("/chat?settings=open");
  }, [openSettings, router]);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#faf9f5]">
      <div className="flex items-center gap-3 text-sm font-medium text-[#525d58]">
        <Loader2 className="h-5 w-5 animate-spin text-[#0d5c4d]" />
        Opening settings…
      </div>
    </div>
  );
}
