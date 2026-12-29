import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex h-full flex-1 items-center justify-center bg-[#faf9f5]">
      <Loader2 className="h-6 w-6 animate-spin text-[#0d5c4d]" />
    </div>
  );
}
