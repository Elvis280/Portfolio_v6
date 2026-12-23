import { MapPin } from "lucide-react";
import type { JourneyMilestone } from "@/components/journey/data/milestones";
import { cn } from "@/lib/utils";

interface CheckpointCardProps {
  milestone: JourneyMilestone;
  className?: string;
}

/**
 * Legacy card view aligned with the current JourneyMilestone schema.
 * The primary Journey section uses the borderless editorial `CheckpointSpread`.
 */
export function CheckpointCard({ milestone, className }: CheckpointCardProps) {
  return (
    <article
      className={cn(
        "relative w-full max-w-[460px] rounded-2xl border border-[#7cb5ff]/25 bg-[#070b14]/72 p-6 text-[#F4F3EF] backdrop-blur-xl sm:p-7",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#F4F3EF]/10 pb-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7cb5ff]">
          CHECKPOINT {milestone.number} — {milestone.category}
        </span>
      </div>

      <p className="mt-5 font-mono text-xs uppercase tracking-[0.16em] text-[#e6b398]">
        {milestone.date}
      </p>

      <h3 className="mt-2 text-2xl font-light text-[#F4F3EF]">
        {milestone.title}
      </h3>

      <p className="mt-2 text-sm text-[#F4F3EF]/75">{milestone.institution}</p>

      <p className="mt-3 text-sm leading-relaxed text-[#F4F3EF]/65">
        {milestone.description}
      </p>

      <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F3EF]/48">
        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{milestone.location}</span>
      </p>
    </article>
  );
}
