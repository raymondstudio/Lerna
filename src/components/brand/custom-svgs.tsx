import * as React from "react";

interface SvgProps {
  className?: string;
}

/**
 * Architectural fluid ribbon SVG backdrop for Lerna's light editorial hero.
 */
export function HeroFlowBackdrop({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 920 680"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="lerna-ribbon-a" x1="120" y1="40" x2="880" y2="540" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAF4F1" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#CFEAE2" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#F5D90A" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="lerna-ribbon-b" x1="220" y1="0" x2="900" y2="620" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F3EC" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#DCE8F8" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#99D5C4" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      <path
        d="M360 -40C470 110 535 230 710 270C850 302 930 390 950 560L950 -40H360Z"
        fill="url(#lerna-ribbon-b)"
      />
      <path
        d="M520 -20C575 145 645 225 795 255C885 273 940 340 945 450L945 -20H520Z"
        fill="url(#lerna-ribbon-a)"
      />
      <path
        d="M275 85C410 180 515 245 695 280C820 304 895 365 930 475"
        stroke="#0D5C4D"
        strokeOpacity="0.16"
        strokeWidth="1.25"
        strokeDasharray="4 6"
      />
      <circle cx="695" cy="280" r="4.5" fill="#0D5C4D" fillOpacity="0.35" />
      <circle cx="515" cy="222" r="3" fill="#F5D90A" />
    </svg>
  );
}

/* Bespoke Two-Tone Editorial Study Feature SVGs */

export function SvgFeatureTutor({ className = "h-11 w-11" }: SvgProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="36" height="36" rx="10" fill="#EAF4F1" />
      <path
        d="M12 15.5C12 13.567 13.567 12 15.5 12H28.5C30.433 12 32 13.567 32 15.5V24.5C32 26.433 30.433 28 28.5 28H20L14.5 32V28H15.5C13.567 28 12 26.433 12 24.5V15.5Z"
        fill="#FFFFFF"
        stroke="#141413"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M17 18.5H27M17 22H23" stroke="#0D5C4D" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="30" cy="14" r="3" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}

export function SvgFeatureGuides({ className = "h-11 w-11" }: SvgProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="36" height="36" rx="10" fill="#F4F2EC" />
      <path
        d="M14 13.5C14 12.6716 14.6716 12 15.5 12H27.5C28.8807 12 30 13.1193 30 14.5V29.5C30 30.3284 29.3284 31 28.5 31H15.5C14.6716 31 14 30.3284 14 29.5V13.5Z"
        fill="#FFFFFF"
        stroke="#141413"
        strokeWidth="1.5"
      />
      <path d="M17.5 12V31" stroke="#141413" strokeWidth="1.5" />
      <path d="M23 12V19.5L25 18L27 19.5V12" fill="#0D5C4D" />
      <path d="M20.5 23.5H26.5M20.5 26.5H24.5" stroke="#8C8A82" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function SvgFeatureArena({ className = "h-11 w-11" }: SvgProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="36" height="36" rx="10" fill="#FAF5DB" />
      <path d="M12 29H18V22H12V29Z" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19 29H25V16H19V29Z" fill="#0D5C4D" stroke="#141413" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M26 29H32V24H26V29Z" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="22" cy="12" r="2.6" fill="#F5D90A" stroke="#141413" strokeWidth="1.3" />
    </svg>
  );
}

export function SvgFeatureAssignments({ className = "h-11 w-11" }: SvgProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="36" height="36" rx="10" fill="#EBF2FA" />
      <rect x="12" y="11.5" width="20" height="21" rx="3.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" />
      <path d="M16.5 18.5L19.5 21.5L26 15" stroke="#0D5C4D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 25.5H27.5M16.5 28.5H23" stroke="#8C8A82" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="29" cy="28" r="3" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}

export function SvgFeatureQuiz({ className = "h-11 w-11" }: SvgProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="36" height="36" rx="10" fill="#F1F0EC" />
      <rect x="12" y="16" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" />
      <rect x="18" y="12" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#0D5C4D" strokeWidth="1.5" />
      <circle cx="25" cy="19" r="3" fill="#F5D90A" stroke="#141413" strokeWidth="1.3" />
    </svg>
  );
}

export function SvgFeatureStudy({ className = "h-11 w-11" }: SvgProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="36" height="36" rx="10" fill="#EAF4F1" />
      <circle cx="22" cy="23" r="9.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.5" />
      <path d="M22 18V23.5L25.5 25.5" stroke="#0D5C4D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 11.5H25" stroke="#141413" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="30" cy="15" r="2.2" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}

/* Custom Two-Tone Onboarding Role Badges */

export function SvgRoleStudent({ className = "h-12 w-12" }: SvgProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#EAF4F1" />
      <path d="M11 20L24 14L37 20L24 26L11 20Z" fill="#FFFFFF" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M16 22.5V29.5C16 31.5 19.6 33.5 24 33.5C28.4 33.5 32 31.5 32 29.5V22.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M35 21V28" stroke="#0D5C4D" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="35" cy="29.5" r="2" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}

export function SvgRoleEducator({ className = "h-12 w-12" }: SvgProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#F4F2EC" />
      <rect x="13" y="13" width="22" height="17" rx="3.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.6" />
      <path d="M18 35H30M24 30V35" stroke="#141413" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="20" r="2.5" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
      <path d="M25 19H30M25 23H28.5" stroke="#0D5C4D" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function SvgRoleProfessional({ className = "h-12 w-12" }: SvgProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#FAF5DB" />
      <rect x="13" y="18" width="22" height="15" rx="3.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.6" />
      <path d="M19 18V15.5C19 14.6716 19.6716 14 20.5 14H27.5C28.3284 14 29 14.6716 29 15.5V18" stroke="#141413" strokeWidth="1.6" />
      <path d="M13 24.5H35" stroke="#0D5C4D" strokeWidth="1.5" />
      <circle cx="24" cy="24.5" r="2.2" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}

export function SvgRoleResearcher({ className = "h-12 w-12" }: SvgProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#EBF2FA" />
      <circle cx="22" cy="22" r="7.5" fill="#FFFFFF" stroke="#141413" strokeWidth="1.6" />
      <path d="M27.5 27.5L34 34" stroke="#0D5C4D" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="22" cy="22" r="3" fill="#F5D90A" stroke="#141413" strokeWidth="1.2" />
    </svg>
  );
}
