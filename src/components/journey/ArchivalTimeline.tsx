"use client";

import { useRef, useState } from "react";
import { JOURNEY_MILESTONES } from "@/data/profile";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * ArchivalTimeline
 *
 * Editorial engineering timeline inspired by Aceternity UI's progressive
 * scroll-linked Timeline beam, React Bits marker states, and Skiper UI's
 * oversized typographic pacing. Built entirely on existing GSAP + ScrollTrigger
 * infrastructure with zero extra dependencies.
 */
export function ArchivalTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const [activeYear, setActiveYear] = useState<string>(
    JOURNEY_MILESTONES[0]?.year ?? "2023",
  );

  useGSAP(
    () => {
      const container = containerRef.current;
      const railFill = railFillRef.current;
      if (!container || !railFill) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Scroll-linked vertical electric-blue spine progression
        gsap.fromTo(
          railFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top 72%",
              end: "bottom 65%",
              scrub: 0.45,
            },
          },
        );

        // Update active year marker smoothly as each row crosses center
        const rows = gsap.utils.toArray<HTMLElement>(
          container.querySelectorAll("[data-timeline-year]"),
        );

        rows.forEach((row) => {
          const year = row.dataset.timelineYear;
          if (!year) return;

          gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: "top 65%",
              end: "bottom 35%",
              onEnter: () => setActiveYear(year),
              onEnterBack: () => setActiveYear(year),
            },
          });
        });
      });

      return () => {
        mm.revert();
      };
    },
    { scope: containerRef },
  );

  const jumpToYear = (year: string) => {
    setActiveYear(year);
    const el = containerRef.current?.querySelector<HTMLElement>(
      `[data-timeline-year="${year}"]`,
    );
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div ref={containerRef} className="mt-16 lg:mt-20 lg:ml-[16%]">
      {/* Compact interactive year index rail */}
      <div
        role="group"
        aria-label="Timeline year jump navigation"
        className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--border)] pb-4"
      >
        <span className="font-mono text-[length:var(--text-micro)] uppercase tracking-[var(--tracking-wide)] text-[var(--fg-subtle)]">
          Index
        </span>
        {JOURNEY_MILESTONES.map((m) => {
          const isActive = activeYear === m.year;
          return (
            <button
              key={m.year}
              type="button"
              aria-pressed={isActive}
              onClick={() => jumpToYear(m.year)}
              className={cn(
                "cursor-pointer font-mono text-[length:var(--text-micro)] uppercase tracking-[var(--tracking-wide)] transition-colors duration-200",
                isActive
                  ? "border-b border-[var(--accent-secondary)] pb-0.5 text-[var(--accent-secondary)]"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg)]",
              )}
            >
              {m.year}
            </button>
          );
        })}
      </div>

      {/* Spine + chronological archive rows */}
      <div className="relative pl-7 sm:pl-10">
        {/* Static base hairline spine */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[7px] w-px bg-[var(--border)]"
        />
        {/* Animated electric-blue progressive spine */}
        <span
          ref={railFillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[7px] w-px origin-top bg-[var(--accent-secondary)]"
        />

        <ol className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {JOURNEY_MILESTONES.map((milestone) => {
            const isActive = activeYear === milestone.year;
            return (
              <li
                key={milestone.year}
                data-timeline-year={milestone.year}
                className="relative grid grid-cols-1 gap-6 py-10 sm:grid-cols-12 sm:items-start lg:py-12"
              >
                {/* Milestone node marker */}
                <button
                  type="button"
                  aria-label={`Highlight year ${milestone.year}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveYear(milestone.year)}
                  className={cn(
                    "absolute top-12 -left-[24px] h-2.5 w-2.5 cursor-pointer rounded-full border transition-all duration-300 sm:-left-[36px]",
                    isActive
                      ? "scale-125 border-[var(--accent-secondary)] bg-[var(--accent-secondary)] shadow-[0_0_0_4px_rgba(59,130,246,0.18)]"
                      : "border-[var(--border-strong)] bg-[var(--surface-dark)] hover:border-[var(--accent-secondary)]",
                  )}
                />

                {/* Editorial oversized year */}
                <div className="sm:col-span-3">
                  <span
                    className={cn(
                      "block font-mono text-4xl font-light leading-none tracking-[var(--tracking-display)] transition-colors duration-300 lg:text-5xl",
                      isActive
                        ? "text-[var(--fg)]"
                        : "text-[var(--fg-subtle)]",
                    )}
                  >
                    {milestone.year}
                  </span>
                </div>

                {/* Milestone entries */}
                <div className="flex flex-col gap-8 sm:col-span-9">
                  {milestone.entries.map((entry) => (
                    <article key={`${milestone.year}-${entry.title}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-[length:var(--text-subhead)] font-light tracking-[var(--tracking-tight)] text-[var(--fg)]">
                          {entry.title}
                        </h3>
                        {entry.period && (
                          <span className="font-mono text-[length:var(--text-micro)] uppercase tracking-[var(--tracking-wide)] text-[var(--accent-secondary)]">
                            {entry.period}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[length:var(--text-micro)] uppercase tracking-[var(--tracking-wide)] text-[var(--fg-subtle)]">
                        {entry.organization}
                      </p>
                      <p className="mt-2.5 max-w-2xl text-[length:var(--text-caption)] leading-[var(--leading-body)] text-[var(--fg-muted)]">
                        {entry.detail}
                      </p>
                    </article>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
