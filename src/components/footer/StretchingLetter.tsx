"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

export type BoringChar = string;

export interface StretchingLetterHandle {
  /** Sets the exact downward gravity stretch in CSS pixels, pinning top edge at natural y = 0 */
  setStretchPx: (deltaPx: number) => void;
  /** Returns the natural unstretched rendered glyph height in CSS pixels */
  getNaturalHeight: () => number;
}

interface StretchingLetterProps {
  char: BoringChar;
  className?: string;
}

const YTUC_MIN = 500;
const YTUC_MAX = 1000;

/**
 * Renders genuine **Amstelvar** variable font typography driven by its native
 * `YTUC` axis (500 → 1000) seamlessly extended with `origin-top scaleY` so
 * the exact bottom edge tracks `deltaPx` cleanly downward with zero seam.
 */
export const StretchingLetter = forwardRef<
  StretchingLetterHandle,
  StretchingLetterProps
>(function StretchingLetter({ char, className }, ref) {
  const spanRef = useRef<HTMLSpanElement>(null);

  useImperativeHandle(ref, () => ({
    getNaturalHeight: () => spanRef.current?.offsetHeight ?? 0,
    setStretchPx: (rawPx: number) => {
      const el = spanRef.current;
      if (!el) return;
      const deltaPx = Math.max(0, rawPx);
      const naturalH = el.offsetHeight || 160;
      const fontSize = parseFloat(window.getComputedStyle(el).fontSize) || 160;

      // Drive native Amstelvar YTUC (500 -> 1000) smoothly over the first 0.65 * naturalH
      const ytucT = Math.max(0, Math.min(1, deltaPx / (naturalH * 0.65)));
      const ytuc = YTUC_MIN + ytucT * (YTUC_MAX - YTUC_MIN);
      const ytucGainPx = ((ytuc - YTUC_MIN) / 1000) * fontSize;

      // Remaining downward distance handled smoothly via origin-top scaleY
      const remainingPx = Math.max(0, deltaPx - ytucGainPx);
      const scaleY = 1 + remainingPx / Math.max(naturalH + ytucGainPx * 0.5, 1);

      el.style.fontVariationSettings = `"YTUC" ${ytuc.toFixed(1)}, "wght" 600, "opsz" 144`;
      el.style.transform = `translate3d(0, ${ytucGainPx.toFixed(2)}px, 0) scaleY(${scaleY.toFixed(4)})`;
    },
  }));

  return (
    <span
      ref={spanRef}
      aria-hidden="true"
      className={`block origin-top select-none uppercase leading-[0.88] tracking-[-0.02em] text-[clamp(2.85rem,14.4vw,14rem)] will-change-[font-variation-settings,transform] ${className ?? ""}`}
      style={{
        fontFamily: "var(--font-amstelvar), var(--font-serif), Georgia, serif",
        fontVariationSettings: `"YTUC" ${YTUC_MIN}, "wght" 600, "opsz" 144`,
        transform: "translate3d(0, 0, 0) scaleY(1)",
      }}
    >
      {char}
    </span>
  );
});
