import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  index?: string;
  label?: string;
  title: string;
  align?: "left" | "offset";
  className?: string;
}

export function SectionHeading({
  index,
  label,
  title,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      data-choreo="heading"
      className={cn(
        "relative flex flex-col gap-4 pt-6",
        align === "offset" && "lg:pl-[16%]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        data-choreo="divider"
        className="absolute inset-x-0 top-0 h-px bg-[var(--border)]"
      />
      {(index || label) && (
        <div className="flex items-center gap-3 font-mono text-[length:var(--text-micro)] uppercase tracking-[var(--tracking-wide)] text-[var(--fg-muted)]">
          {index && <span className="text-[var(--accent)]">{index}</span>}
          {index && label && (
            <span aria-hidden="true" className="h-px w-6 bg-[var(--border-strong)]" />
          )}
          {label && <span>{label}</span>}
        </div>
      )}
      <h2 className="max-w-4xl text-[length:var(--text-section)] font-light leading-[var(--leading-tight)] tracking-[var(--tracking-tight)] text-[var(--fg)]">
        {title}
      </h2>
    </div>
  );
}
