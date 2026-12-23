"use client";

import { useEffect, useRef, useState } from "react";

const BRAND_LETTERS = Array.from("DIGITAL ARCHIVE");

interface HeroLogoRevealProps {
  onRevealStart?: () => void;
}

/**
 * HeroLogoReveal
 *
 * Driven by pure GPU-composited CSS `@keyframes` so the letter slide-in and
 * curtain lift stay buttery-smooth on mobile even while WebGL compiles behind it.
 * Unmounts cleanly after the lift finishes (or immediately on tap / reduced motion).
 */
export function HeroLogoReveal({ onRevealStart }: HeroLogoRevealProps) {
  const startedRef = useRef(false);
  const [hidden, setHidden] = useState(false);

  const dismiss = () => {
    document.body.style.overflow = "";
    if (!startedRef.current) {
      startedRef.current = true;
      onRevealStart?.();
    }
    setHidden(true);
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";

    // Trigger Hero heading entrance right as the curtain begins lifting (1.35s)
    const startTimer = window.setTimeout(() => {
      if (!startedRef.current) {
        startedRef.current = true;
        onRevealStart?.();
      }
    }, 1350);

    // Unlock scroll and unmount cleanly after curtain finishes lifting (1.35s + 0.72s)
    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = "";
      setHidden(true);
    }, 2200);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = "";
    };
  }, [onRevealStart]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      onClick={dismiss}
      className="hero-curtain-safe fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#080808] text-[#F4F3EF] will-change-transform"
    >
      <div className="hero-logo-lift flex flex-col items-center gap-4 px-6 text-center will-change-transform">
        <div className="flex items-baseline overflow-hidden py-1">
          {BRAND_LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className="hero-char-rise inline-block text-[clamp(1.75rem,5.4vw,4.5rem)] font-light leading-none tracking-[-0.03em]"
              style={{ animationDelay: `${idx * 24}ms` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
          <span
            className="hero-char-rise inline-block text-[clamp(1.75rem,5.4vw,4.5rem)] font-light leading-none text-[#398BFF]"
            style={{ animationDelay: `${BRAND_LETTERS.length * 24}ms` }}
          >
            .
          </span>
        </div>

        <span className="hero-line-draw h-px w-28 origin-left bg-[#398BFF]/70" />

        <span
          className="hero-char-rise font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4F3EF]/48"
          style={{ animationDelay: "360ms" }}
        >
          Devansh Sharma · 2026
        </span>
      </div>
    </div>
  );
}
