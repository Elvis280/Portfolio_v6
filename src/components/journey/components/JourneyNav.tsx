import type { JourneyMilestone } from "@/components/journey/data/milestones";
import { cn } from "@/lib/utils";

interface JourneyNavProps {
  milestones: JourneyMilestone[];
  activeIndex: number;
}

/**
 * Minimal left-edge vertical journey progress rail.
 * Active checkpoint highlighted with warm peach (#e6b398).
 */
export function JourneyNav({ milestones, activeIndex }: JourneyNavProps) {
  return (
    <nav
      aria-label="Journey checkpoints"
      className="hidden select-none lg:flex lg:flex-col"
    >
      <ol className="relative flex flex-col gap-7 pl-5">
        {/* Thin vertical connecting line */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[5px] top-2 w-px bg-[#F4F3EF]/14"
        />

        {milestones.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <li key={item.id} className="relative flex items-center gap-3">
              {/* Circular indicator dot */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -left-5 h-[11px] w-[11px] rounded-full border transition-all duration-300",
                  isActive
                    ? "scale-110 border-[#e6b398] bg-[#e6b398] shadow-[0_0_12px_rgba(230,179,152,0.55)]"
                    : "border-[#F4F3EF]/28 bg-[#05080f]",
                )}
              />

              <span
                className={cn(
                  "whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300",
                  isActive ? "text-[#e6b398]" : "text-[#F4F3EF]/38",
                )}
              >
                {item.number} / {item.navLabel}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
