import type { RefObject } from "react";

interface JourneyProgressProps {
  activeIndex: number;
  total: number;
  barRef?: RefObject<HTMLSpanElement | null>;
}

function formatNum(value: number) {
  return String(value).padStart(2, "0");
}

/**
 * Compact persistent checkpoint progress indicator (e.g. 01 / 03).
 */
export function JourneyProgress({
  activeIndex,
  total,
  barRef,
}: JourneyProgressProps) {
  const safeTotal = Math.max(1, total);
  const current = Math.min(safeTotal, Math.max(1, activeIndex + 1));

  return (
    <div
      aria-live="polite"
      className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4F3EF]/85"
    >
      <span>
        {formatNum(current)}
        <span className="mx-1.5 text-[#F4F3EF]/35">/</span>
        <span className="text-[#F4F3EF]/45">{formatNum(safeTotal)}</span>
      </span>
      <span
        aria-hidden="true"
        className="relative h-px w-24 overflow-hidden bg-[#F4F3EF]/18 sm:w-32"
      >
        <span
          ref={barRef}
          className="absolute inset-y-0 left-0 w-full origin-left bg-[#5ea2ff]"
          style={{ transform: `scaleX(${current / safeTotal})` }}
        />
      </span>
    </div>
  );
}
