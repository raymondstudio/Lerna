import * as React from "react";
import { cn } from "@/lib/utils";

function Badge({
  className,
  variant = "neutral",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "neutral" | "brand" | "citron" | "subtle";
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variant === "brand" && "border-[#cfe5dd] bg-[#eaf4f1] text-[#0d5c4d]",
        variant === "citron" && "border-[#e6cb00]/40 bg-[#f5d90a] text-[#141413] font-semibold",
        variant === "subtle" && "border-[#e5e2da] bg-[#f7f6f2] text-[#5c5b57]",
        variant === "neutral" && "border-[#dfdacf] bg-white text-[#141413]",
        className
      )}
      {...props}
    />
  );
}

export function StatusSignal({
  tone = "live",
  label,
  className,
}: {
  tone?: "live" | "pending" | "archived" | "error";
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs font-medium text-[#141413]", className)}>
      {tone === "live" && (
        <span className="h-2 w-2 rounded-full bg-[#10b981] ring-[3px] ring-[#10b981]/20" aria-hidden="true" />
      )}
      {tone === "pending" && (
        <svg className="h-3 w-3 text-amber-500" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.5 2" />
        </svg>
      )}
      {tone === "archived" && (
        <span className="h-2.5 w-2.5 rounded-full border-[1.6px] border-[#8c8a82]" aria-hidden="true" />
      )}
      {tone === "error" && (
        <svg className="h-3 w-3 text-rose-500" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3.5 8.5L8.5 3.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )}
      <span>{label}</span>
    </span>
  );
}

export { Badge };
