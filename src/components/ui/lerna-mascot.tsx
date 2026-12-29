"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type MascotSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<MascotSize, string> = {
  xs: "h-6 w-6",
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
  xl: "h-16 w-16",
};

/**
 * Pure GPU-composited animated Lerna study companion mascot in light emerald-spruce,
 * warm cream, mint, and citron-gold glasses/accents.
 */
export function LernaMascot({
  size = "sm",
  showStatusDot = false,
  mood = "friendly",
  className,
}: {
  size?: MascotSize;
  showStatusDot?: boolean;
  mood?: "friendly" | "study" | "celebrate";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full ring-1 ring-[#97D4B6] select-none transition-transform duration-200 hover:scale-[1.06]",
        SIZE_CLASSES[size],
        className
      )}
      style={{
        background: "linear-gradient(155deg, #E3F4EE 0%, #BEE7D8 100%)",
        boxShadow:
          "inset 0 1.5px 1px rgba(255,255,255,0.9), inset 0 -1.5px 3px rgba(13,92,77,0.12), 0 4px 12px -4px rgba(13,92,77,0.2)",
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full overflow-hidden rounded-full">
        <circle cx="32" cy="34" r="24" fill="#FFFFFF" opacity="0.35" />

        {mood === "celebrate" && (
          <g className="avatar-orbit">
            <circle cx="11" cy="18" r="2.3" fill="#F5D90A" />
            <circle cx="53" cy="17" r="1.8" fill="#0D5C4D" opacity="0.55" />
          </g>
        )}

        <g className="avatar-breathe">
          {/* Body */}
          <path
            d="M14 59C15 41 21.5 34 32 34C42.5 34 49 41 50 59H14Z"
            fill="#0D5C4D"
            stroke="#141413"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Warm cream belly */}
          <path
            d="M21 59C21.8 46.5 26 41 32 41C38 41 42.2 46.5 43 59H21Z"
            fill="#FAF9F5"
          />

          {/* Tiny graduation / study ribbon scarf */}
          <path
            d="M22 39.5C26 43 38 43 42 39.5"
            stroke="#F5D90A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Head */}
          <circle
            cx="32"
            cy="26"
            r="14.5"
            fill="#0D5C4D"
            stroke="#141413"
            strokeWidth="2"
          />

          {/* Cheek / face mask */}
          <path
            d="M20.5 27C20.5 20.8 25.5 17 32 17C38.5 17 43.5 20.8 43.5 27C43.5 32.8 38.6 36.2 32 36.2C25.4 36.2 20.5 32.8 20.5 27Z"
            fill="#EAF4F1"
          />

          {/* Rosy cheeks */}
          <circle cx="22.8" cy="29.8" r="2.2" fill="#F48F80" opacity="0.55" />
          <circle cx="41.2" cy="29.8" r="2.2" fill="#F48F80" opacity="0.55" />

          {/* Eyes + Blink */}
          <g>
            <circle cx="26.2" cy="25.5" r="2.8" fill="#FFFFFF" />
            <circle cx="26.2" cy="25.6" r="1.9" fill="#141413" />
            <circle cx="26.8" cy="24.9" r="0.65" fill="#FFFFFF" />
            <rect
              x="23"
              y="22.2"
              width="6.4"
              height="6.8"
              rx="2"
              fill="#EAF4F1"
              className="avatar-blink"
            />

            <circle cx="37.8" cy="25.5" r="2.8" fill="#FFFFFF" />
            <circle cx="37.8" cy="25.6" r="1.9" fill="#141413" />
            <circle cx="38.4" cy="24.9" r="0.65" fill="#FFFFFF" />
            <rect
              x="34.6"
              y="22.2"
              width="6.4"
              height="6.8"
              rx="2"
              fill="#EAF4F1"
              className="avatar-blink"
            />
          </g>

          {/* Signature study glasses in charcoal + citron highlight */}
          <g stroke="#141413" strokeWidth="1.7" fill="rgba(255,255,255,0.18)">
            <circle cx="26.2" cy="25.5" r="4.6" />
            <circle cx="37.8" cy="25.5" r="4.6" />
            <path d="M30.8 25.5H33.2" strokeLinecap="round" />
          </g>

          {/* Beak */}
          <path
            d="M29.4 29.8L32 32.8L34.6 29.8C33.4 29 30.6 29 29.4 29.8Z"
            fill="#F59E0B"
            stroke="#141413"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Little study tuft */}
          <path
            d="M32 11.5C32 9 34 7.5 35.8 8.4C34.5 9.8 34.4 11 34.8 11.8"
            stroke="#F5D90A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {showStatusDot && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-[1.5px] border-white bg-[#10b981] shadow-[0_0_0_2px_rgba(16,185,129,0.28)]"
        />
      )}
    </span>
  );
}
