"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  StretchingLetter,
  type BoringChar,
  type StretchingLetterHandle,
} from "@/components/footer/StretchingLetter";

interface LetterConfig {
  char: BoringChar;
  /** Stretch ratio relative to lead letter `O` (O lowest -> B -> R; I, N, G stay natural) */
  ratio: number;
  accent?: boolean;
}

const LETTERS: LetterConfig[] = [
  { char: "F", ratio: 0.7 },
  { char: "I", ratio: 1.0, accent: true },
  { char: "N", ratio: 0.42 },
  { char: "A", ratio: 0 },
  { char: "L", ratio: 0 },
  { char: "E", ratio: 0 },
];

const BOTTOM_MARGIN_PX = 80;

/**
 * Scroll-driven BORING stretching wordmark powered by Amstelvar `YTUC`.
 *  1. Enters completely at natural unstretched proportions.
 *  2. Once the bottom of `I` reaches 80px above the viewport bottom edge,
 *     continued scrolling pins `I`'s bottom edge at that exact 80px gap —
 *     stretching O (1.0x) -> B (0.7x) -> R (0.42x) far downward while I, N, G stay anchored.
 *  3. Scrolling back up retracts smoothly back to natural height.
 */
export function StretchingWord({ children }: { children?: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(StretchingLetterHandle | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const mqDesktop = window.matchMedia("(min-width: 768px)");
    let raf = 0;

    const sync = () => {
      raf = 0;

      const oHandle = letterRefs.current[1]; // Index 1 = "O"
      const naturalH = oHandle?.getNaturalHeight() ?? 160;
      const rect = wrap.getBoundingClientRect();
      const naturalBottom = rect.top + naturalH;

      // Exact pull distance so the lead letter's bottom edge stays pinned 80px above viewport bottom
      const rawPull = window.innerHeight - BOTTOM_MARGIN_PX - naturalBottom;
      const maxPull = mqDesktop.matches ? naturalH * 2.25 : naturalH * 0.95;
      const pullPx = Math.max(0, Math.min(maxPull, rawPull));

      for (let i = 0; i < LETTERS.length; i++) {
        letterRefs.current[i]?.setStretchPx(pullPx * LETTERS[i].ratio);
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    mqDesktop.addEventListener("change", schedule);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mqDesktop.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-label="FINALE"
      role="img"
      className="relative w-full select-none pb-2 md:pb-[clamp(11rem,22vw,20rem)]"
    >
      <div className="flex w-full items-start justify-between">
        {LETTERS.map((cfg, idx) => (
          <div
            key={`${cfg.char}-${idx}`}
            className={cfg.accent ? "text-[#e6b398]" : "text-[#F4F3EF]"}
          >
            <StretchingLetter
              ref={(handle) => {
                letterRefs.current[idx] = handle;
              }}
              char={cfg.char}
            />
          </div>
        ))}
      </div>

      {/* Right-side content tucked cleanly into the open space beneath "ALE" on desktop, stacked safely below stretch on mobile */}
      {children && (
        <div className="relative z-10 mt-[clamp(6.2rem,24vw,8.5rem)] md:absolute md:left-[52%] md:right-0 md:top-[clamp(8.5rem,18.5vw,18.5rem)] md:mt-0 md:pl-4 lg:pl-8">
          {children}
        </div>
      )}
    </div>
  );
}
