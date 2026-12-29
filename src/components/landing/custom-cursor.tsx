"use client";

import { useEffect, useRef, useState } from "react";

type CursorVariant = "default" | "pointer" | "label" | "hidden";

/**
 * Custom desktop landing cursor in Lerna's emerald-spruce (#0D5C4D) and citron-gold (#F5D90A) theme.
 * Runs exclusively via requestAnimationFrame + transform3d on fine pointers; disabled on touch
 * devices and under prefers-reduced-motion.
 */
export function CustomLandingCursor() {
  const [enabled, setEnabled] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [label, setLabel] = useState("");
  const [pressed, setPressed] = useState(false);

  const pointerRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: -120, y: -120 });
  const currentHalo = useRef({ x: -120, y: -120 });
  const visibleRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapability = () => {
      const active = finePointer.matches && !reducedMotion.matches;
      setEnabled(active);
      document.documentElement.classList.toggle("lerna-custom-cursor", active);
    };

    syncCapability();
    finePointer.addEventListener("change", syncCapability);
    reducedMotion.addEventListener("change", syncCapability);

    return () => {
      document.documentElement.classList.remove("lerna-custom-cursor");
      finePointer.removeEventListener("change", syncCapability);
      reducedMotion.removeEventListener("change", syncCapability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const tick = () => {
      currentHalo.current.x += (targetPos.current.x - currentHalo.current.x) * 0.22;
      currentHalo.current.y += (targetPos.current.y - currentHalo.current.y) * 0.22;

      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${currentHalo.current.x}px, ${currentHalo.current.y}px, 0)`;
      }
      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${targetPos.current.x}px, ${targetPos.current.y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const resolveInteractive = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setVariant("default");
        setLabel("");
        return;
      }

      if (target.closest("input, textarea, select, [contenteditable='true']")) {
        setVariant("hidden");
        setLabel("");
        return;
      }

      const labeled = target.closest<HTMLElement>("[data-cursor-label]");
      if (labeled?.dataset.cursorLabel) {
        setVariant("label");
        setLabel(labeled.dataset.cursorLabel);
        return;
      }

      if (target.closest("a, button, summary, [role='button'], [data-cursor='pointer']")) {
        setVariant("pointer");
        setLabel("");
        return;
      }

      setVariant("default");
      setLabel("");
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!visibleRef.current) {
        visibleRef.current = true;
        currentHalo.current = { x: event.clientX, y: event.clientY };
      }
      targetPos.current = { x: event.clientX, y: event.clientY };
      resolveInteractive(event.target);
    };

    const handleLeave = () => {
      visibleRef.current = false;
      setVariant("hidden");
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isHidden = variant === "hidden";
  const isPointer = variant === "pointer";
  const isLabel = variant === "label";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2147483640] overflow-hidden"
    >
      {/* Trailing Emerald & Citron Halo Ring */}
      <div
        ref={haloRef}
        className="fixed left-0 top-0 -ml-5 -mt-5 will-change-transform transition-opacity duration-150"
        style={{
          opacity: isHidden ? 0 : 1,
        }}
      >
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 ease-out"
          style={{
            transform: pressed
              ? "scale(0.72)"
              : isLabel
              ? "scale(1.35)"
              : isPointer
              ? "scale(1.18)"
              : "scale(1)",
            borderColor: isPointer || isLabel ? "rgba(13, 92, 77, 0.72)" : "rgba(13, 92, 77, 0.28)",
            backgroundColor: isPointer
              ? "rgba(245, 217, 10, 0.16)"
              : isLabel
              ? "rgba(234, 244, 241, 0.45)"
              : "rgba(234, 244, 241, 0.2)",
            boxShadow:
              isPointer || isLabel
                ? "0 0 0 3px rgba(245, 217, 10, 0.14), 0 6px 20px rgba(13, 92, 77, 0.14)"
                : "none",
          }}
        />
      </div>

      {/* Crisp Direct Pointer Nib + Optional Floating Action Pill */}
      <div
        ref={pointerRef}
        className="fixed left-0 top-0 will-change-transform transition-opacity duration-100"
        style={{ opacity: isHidden ? 0 : 1 }}
      >
        <div
          className="relative flex items-start transition-transform duration-150 ease-out"
          style={{
            transform: pressed
              ? "scale(0.86)"
              : isPointer
              ? "scale(1.08) rotate(-4deg)"
              : "scale(1)",
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="-ml-1 -mt-1 drop-shadow-[0_3px_8px_rgba(13,92,77,0.28)]"
          >
            <path
              d="M4.5 3.5L19 10.6L12.3 12.6L9.7 19.2L4.5 3.5Z"
              fill={isPointer ? "#0D5C4D" : "#141413"}
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="14.5" cy="14.5" r="2.2" fill="#F5D90A" />
          </svg>

          {isLabel && label && (
            <span className="ml-2 mt-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#52d6b9]/40 bg-[#0d5c4d] px-3 py-1 text-[11px] font-semibold tracking-wide text-white shadow-[0_10px_24px_-6px_rgba(13,92,77,0.45)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f5d90a]" />
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
