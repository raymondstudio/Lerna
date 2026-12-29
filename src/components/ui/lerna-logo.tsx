import Link from "next/link";
import { cn } from "@/lib/utils";

interface LernaLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showBadge?: boolean;
  subtitle?: string;
  className?: string;
}

export function LernaLogo({
  href = "/",
  size = "md",
  variant = "light",
  showBadge = false,
  subtitle,
  className,
}: LernaLogoProps) {
  const markSize = size === "sm" ? 28 : size === "lg" ? 36 : 32;
  const scriptSize =
    size === "sm"
      ? "text-[23px] leading-none"
      : size === "lg"
      ? "text-[31px] leading-none"
      : "text-[27px] leading-none";

  const isDark = variant === "dark";

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      {/* Tactile 3D Emerald-Spruce Badge with Lerna's Signature Ribbon-Loop L */}
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.06] group-hover:-rotate-2"
      >
        <defs>
          <linearGradient id="lerna-ribbon-grad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#127C67" />
            <stop offset="100%" stopColor="#084539" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="11"
          fill={isDark ? "#FFFFFF" : "url(#lerna-ribbon-grad)"}
          stroke={isDark ? "rgba(255,255,255,0.22)" : "rgba(13,92,77,0.2)"}
        />
        <path
          d="M9 5.5H27"
          stroke={isDark ? "rgba(20,20,19,0.08)" : "rgba(255,255,255,0.28)"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M14.5 11.2C14.5 16.4 13.8 21.8 11.8 23.6C10.5 24.8 9.8 22.8 11.4 21.3C13.6 19.3 19.8 24.5 23.8 22.8C26.2 21.8 26.2 19.2 23.6 19C20.2 18.8 16.2 21.5 14.5 22.8"
          stroke={isDark ? "#0D5C4D" : "#FFFFFF"}
          strokeWidth="2.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24.5" cy="11.2" r="2.3" fill="#F5D90A" />
      </svg>

      <span className="inline-flex flex-col">
        <span className="inline-flex items-baseline gap-1.5">
          <span
            className={cn(
              "font-script tracking-[-0.01em] pt-0.5 transition-colors",
              scriptSize,
              isDark ? "text-white" : "text-[#0D5C4D] group-hover:text-[#09453A]"
            )}
          >
            Lerna
          </span>
          {showBadge && (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 font-sans text-[10px] font-semibold tracking-wide",
                isDark ? "bg-white/15 text-white" : "bg-[#eaf4f1] text-[#0d5c4d]"
              )}
            >
              AI
            </span>
          )}
        </span>
        {subtitle && (
          <span className="text-[11px] font-medium leading-tight text-[#5c5b57]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30 rounded-lg">
      {content}
    </Link>
  );
}
