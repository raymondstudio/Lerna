"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarTheme {
  bgFrom: string;
  bgTo: string;
  ring: string;
  orbitColor: string;
  coat: string;
  accent: string;
  hair: string;
  skin: string;
  variant: 0 | 1 | 2 | 3 | 4 | 5;
}

const AVATAR_THEMES: AvatarTheme[] = [
  {
    bgFrom: "#E7F5EE",
    bgTo: "#C5E7D6",
    ring: "ring-[#97D4B6]",
    orbitColor: "#0D5C4D",
    coat: "#0D5C4D",
    accent: "#F5D90A",
    hair: "#1F2937",
    skin: "#D18D64",
    variant: 0,
  },
  {
    bgFrom: "#E8F1FF",
    bgTo: "#C7DCFE",
    ring: "ring-[#A8C8FC]",
    orbitColor: "#2563EB",
    coat: "#1D4ED8",
    accent: "#93C5FD",
    hair: "#18181B",
    skin: "#8F5739",
    variant: 1,
  },
  {
    bgFrom: "#FEF4DF",
    bgTo: "#FAE0AC",
    ring: "ring-[#F0C875]",
    orbitColor: "#D97706",
    coat: "#D97706",
    accent: "#0D5C4D",
    hair: "#292524",
    skin: "#E2AA82",
    variant: 2,
  },
  {
    bgFrom: "#FCEBF0",
    bgTo: "#F7CADB",
    ring: "ring-[#EBAEC4]",
    orbitColor: "#DB2777",
    coat: "#BE185D",
    accent: "#FDE047",
    hair: "#1C1917",
    skin: "#B6724C",
    variant: 3,
  },
  {
    bgFrom: "#EFEAFE",
    bgTo: "#D8CAFD",
    ring: "ring-[#BEA7F8]",
    orbitColor: "#7C3AED",
    coat: "#5B21B6",
    accent: "#34D399",
    hair: "#18181B",
    skin: "#EFC5A5",
    variant: 4,
  },
  {
    bgFrom: "#EAF7F2",
    bgTo: "#C8ECE0",
    ring: "ring-[#95D2BC]",
    orbitColor: "#059669",
    coat: "#065F46",
    accent: "#F59E0B",
    hair: "#27272A",
    skin: "#7E482D",
    variant: 5,
  },
];

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-6 w-6",
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-12 w-12",
  xl: "h-[74px] w-[74px]",
};

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function StudioAvatar({
  name,
  size = "md",
  showStatusDot = false,
  className,
}: {
  name: string;
  size?: AvatarSize;
  showStatusDot?: boolean;
  className?: string;
}) {
  const safeName = name.trim() || "Lerna Student";
  const hash = hashSeed(safeName);
  const theme = AVATAR_THEMES[hash % AVATAR_THEMES.length];

  const floatDelay = `${((hash % 11) * 0.28).toFixed(2)}s`;
  const blinkDelay = `${((hash % 9) * 0.37).toFixed(2)}s`;
  const showOrbit = size === "md" || size === "lg" || size === "xl";

  const dotSize =
    size === "xl"
      ? "h-4 w-4 border-[2.5px]"
      : size === "lg"
      ? "h-3 w-3 border-2"
      : "h-2.5 w-2.5 border-[1.5px]";

  return (
    <span
      className={cn(
        "group/avatar relative inline-flex shrink-0 items-center justify-center rounded-full ring-1 select-none transition-transform duration-200 ease-out hover:scale-[1.08]",
        theme.ring,
        SIZE_CLASSES[size],
        className
      )}
      style={{
        background: `linear-gradient(155deg, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
        boxShadow:
          "inset 0 1.5px 1px rgba(255,255,255,0.92), inset 0 -1.5px 3px rgba(20,20,19,0.09), 0 4px 12px -4px rgba(20,20,19,0.18)",
      }}
      title={safeName}
      aria-label={safeName}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-full w-full overflow-hidden rounded-full"
        aria-hidden="true"
      >
        <circle cx="32" cy="34" r="24" fill="#FFFFFF" opacity="0.34" />

        {showOrbit && (
          <g className="avatar-orbit">
            <circle cx="11" cy="18" r="2.2" fill={theme.accent} />
            <circle cx="53" cy="17" r="1.7" fill={theme.orbitColor} opacity="0.6" />
          </g>
        )}

        <g className="avatar-breathe" style={{ animationDelay: floatDelay }}>
          <path
            d="M10 66C11.8 50.5 21 44 32 44C43 44 52.2 50.5 54 66H10Z"
            fill={theme.coat}
            stroke="#141413"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {theme.variant % 2 === 0 ? (
            <path
              d="M23 45.8C26.5 51 37.5 51 41 45.8"
              stroke={theme.accent}
              strokeWidth="2.7"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M25 45L32 53L39 45"
              fill="#FFFFFF"
              fillOpacity="0.95"
              stroke="#141413"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          )}

          <rect
            x="27.5"
            y="38"
            width="9"
            height="8.5"
            rx="4.2"
            fill={theme.skin}
            stroke="#141413"
            strokeWidth="2"
          />

          {(theme.variant === 1 || theme.variant === 3) && (
            <path
              d="M16 27.5C16 17 22.8 10.5 32 10.5C41.2 10.5 48 17 48 27.5V39.5C48 42.2 44.5 43.8 41.5 42V29H22.5V42C19.5 43.8 16 42.2 16 39.5V27.5Z"
              fill={theme.hair}
              stroke="#141413"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}

          {theme.variant === 4 && (
            <circle
              cx="32"
              cy="25"
              r="16.8"
              fill={theme.hair}
              stroke="#141413"
              strokeWidth="2"
            />
          )}

          {theme.variant === 2 && (
            <path
              d="M15.5 30C15.5 19 22.8 11.5 32 11.5C41.2 11.5 48.5 19 48.5 30"
              stroke="#141413"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          )}

          <circle cx="18.8" cy="29.5" r="3.4" fill={theme.skin} stroke="#141413" strokeWidth="1.9" />
          <circle cx="45.2" cy="29.5" r="3.4" fill={theme.skin} stroke="#141413" strokeWidth="1.9" />

          <rect
            x="19"
            y="15.5"
            width="26"
            height="26"
            rx="13"
            fill={theme.skin}
            stroke="#141413"
            strokeWidth="2.1"
          />

          {theme.variant === 0 && (
            <>
              <path
                d="M19 23.8C20.2 15.5 26 11.5 32.5 11.5C39 11.5 44 15.8 45 23.5C41.5 21 36 20.5 31.5 21C26.5 21.5 22.2 22.5 19 23.8Z"
                fill={theme.hair}
                stroke="#141413"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M20.8 17.5C23.5 10 40.5 10 43.2 17.5Z"
                fill={theme.accent}
                stroke="#141413"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </>
          )}

          {theme.variant === 1 && (
            <path
              d="M19.2 23.5C21.5 17.2 28.5 15 34.5 16.5C39 17.6 42.8 20.2 44.8 23.5C41 20 33 19 25.5 22C23 23 21 23.5 19.2 23.5Z"
              fill={theme.hair}
              stroke="#141413"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          )}

          {theme.variant === 2 && (
            <>
              <path
                d="M19.5 23C21.2 16.5 26.5 13.8 32 13.8C37.5 13.8 42.8 16.5 44.5 23C40.8 20.5 36 19.8 32 19.8C28 19.8 23.2 20.5 19.5 23Z"
                fill={theme.hair}
                stroke="#141413"
                strokeWidth="2"
              />
              <rect
                x="14"
                y="25.5"
                width="4.6"
                height="9.5"
                rx="2.3"
                fill={theme.accent}
                stroke="#141413"
                strokeWidth="1.8"
              />
              <rect
                x="45.4"
                y="25.5"
                width="4.6"
                height="9.5"
                rx="2.3"
                fill={theme.accent}
                stroke="#141413"
                strokeWidth="1.8"
              />
            </>
          )}

          {theme.variant === 3 && (
            <path
              d="M19.2 24C22.8 17.8 31 15.8 44.8 22C42.8 16 37.5 13.5 31.5 13.5C25.2 13.5 20.2 17.2 19.2 24Z"
              fill={theme.hair}
              stroke="#141413"
              strokeWidth="2"
            />
          )}

          {theme.variant === 4 && (
            <path
              d="M20.2 23C22.8 18.8 27.5 17.2 32 17.2C36.5 17.2 41.2 18.8 43.8 23C42.2 17.5 37.5 14 32 14C26.5 14 21.8 17.5 20.2 23Z"
              fill={theme.hair}
              stroke="#141413"
              strokeWidth="1.9"
            />
          )}

          {theme.variant === 5 && (
            <>
              <path
                d="M19.2 22.5C22 15.2 28.5 13 34.5 13.5C40 14 43.8 17.2 44.8 22.5H19.2Z"
                fill={theme.coat}
                stroke="#141413"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M21 22.5H48.5" stroke="#141413" strokeWidth="2.4" strokeLinecap="round" />
            </>
          )}

          <circle cx="23.5" cy="31.8" r="2.3" fill="#F48F80" opacity="0.52" />
          <circle cx="40.5" cy="31.8" r="2.3" fill="#F48F80" opacity="0.52" />

          <g>
            <circle cx="26.2" cy="27.8" r="3" fill="#FFFFFF" />
            <circle cx="26.2" cy="28" r="2.05" fill="#141413" />
            <circle cx="26.9" cy="27.2" r="0.7" fill="#FFFFFF" />
            <rect
              x="22.8"
              y="24.2"
              width="6.8"
              height="7.6"
              rx="2"
              fill={theme.skin}
              className="avatar-blink"
              style={{ animationDelay: blinkDelay }}
            />

            <circle cx="37.8" cy="27.8" r="3" fill="#FFFFFF" />
            <circle cx="37.8" cy="28" r="2.05" fill="#141413" />
            <circle cx="38.5" cy="27.2" r="0.7" fill="#FFFFFF" />
            <rect
              x="34.4"
              y="24.2"
              width="6.8"
              height="7.6"
              rx="2"
              fill={theme.skin}
              className="avatar-blink"
              style={{ animationDelay: blinkDelay }}
            />
          </g>

          {(theme.variant === 1 || theme.variant === 4) && (
            <g stroke="#141413" strokeWidth="1.65" fill="rgba(255,255,255,0.14)">
              <circle cx="26.2" cy="27.8" r="4.6" />
              <circle cx="37.8" cy="27.8" r="4.6" />
              <path d="M30.8 27.8H33.2" strokeLinecap="round" />
            </g>
          )}

          <path
            d="M28.2 34.4C29.8 36.5 34.2 36.5 35.8 34.4"
            stroke="#141413"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {showStatusDot && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-white bg-[#10b981] shadow-[0_0_0_2px_rgba(16,185,129,0.28)]",
            dotSize
          )}
        />
      )}
    </span>
  );
}
