import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface JourneyBottomBarProps {
  activeIndex: number;
  total: number;
}

function formatNum(value: number) {
  return String(value).padStart(2, "0");
}

/**
 * Quiet bottom bar with segmented checkpoint progress (01 / 04)
 * and subtle scroll-to-continue cue.
 */
export function JourneyBottomBar({
  activeIndex,
  total,
}: JourneyBottomBarProps) {
  const safeTotal = Math.max(1, total);
  const current = Math.min(safeTotal, Math.max(1, activeIndex + 1));

  return (
    <div className="flex w-full items-center justify-between gap-6">
      {/* Left: counter + segmented progress bars */}
      <div className="flex items-center gap-4" aria-live="polite">
        <span className="font-mono text-[12px] tabular-nums text-[var(--ink-dark)]/82">
          {formatNum(current)}
          <span className="mx-1.5 text-[var(--ink-dark)]/32">/</span>
          <span className="text-[var(--ink-dark)]/45">{formatNum(safeTotal)}</span>
        </span>

        <div aria-hidden="true" className="flex items-center gap-1.5">
          {Array.from({ length: safeTotal }).map((_, idx) => {
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;
            return (
              <span
                key={idx}
                className={cn(
                  "h-[2px] transition-[width,background-color] duration-300",
                  isActive
                    ? "w-8 bg-[var(--accent-violet-bright)]"
                    : isPassed
                      ? "w-5 bg-[var(--accent-lavender)]/55"
                      : "w-5 bg-[var(--ink-dark)]/18",
                )}
              />
            );
          })}
        </div>
      </div>

      {/* Right: scroll cue */}
      <div className="inline-flex items-center gap-2 font-mono text-[12px] text-[var(--ink-dark)]/50">
        <span>Scroll to continue</span>
        <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
      </div>
    </div>
  );
}
