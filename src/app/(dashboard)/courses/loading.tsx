import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center h-full bg-[#faf9f5]">
      <Loader2 className="w-6 h-6 text-[#0d5c4d] animate-spin" />
    </div>
  );
}
