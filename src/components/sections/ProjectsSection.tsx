"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  PixelSwapPlate,
  ProjectLogoMark,
} from "@/components/exhibition/PixelSwapPlate";
import { Container } from "@/components/shared/Container";
import { PROJECT_EXHIBITS } from "@/data/projects";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const TOTAL_EXHIBITS = PROJECT_EXHIBITS.length;

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!section || !viewport || !track) return;

      const updateProgressUI = (progress: number) => {
        const clamped = Math.min(1, Math.max(0, progress));
        const nextIndex = Math.round(clamped * (TOTAL_EXHIBITS - 1));
        setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
      };

      const mm = gsap.matchMedia();

      // Desktop: pin the exhibition container and scrub horizontal track x translation continuously
      mm.add("(min-width: 1024px)", () => {
        const getDistance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);

        updateProgressUI(0);

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${Math.max(getDistance(), window.innerHeight * 2.2)}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: TOTAL_EXHIBITS > 1 ? 1 / (TOTAL_EXHIBITS - 1) : 1,
              duration: { min: 0.25, max: 0.55 },
              delay: 0.12,
              ease: "power2.out",
            },
            onUpdate: (self) => updateProgressUI(self.progress),
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(track, { clearProps: "transform" });
        };
      });

      // Mobile / Tablet: native horizontal swipe updating active state
      mm.add("(max-width: 1023px)", () => {
        const onScroll = () => {
          const maxScroll = Math.max(
            0,
            viewport.scrollWidth - viewport.clientWidth,
          );
          const progress =
            maxScroll > 0 ? viewport.scrollLeft / maxScroll : 0;
          updateProgressUI(progress);
        };

        onScroll();
        viewport.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);

        return () => {
          viewport.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
        };
      },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      data-theme="dark"
      aria-labelledby="work-heading"
      className="theme-dark atmosphere-work relative flex min-h-svh flex-col justify-between overflow-x-clip bg-[var(--surface-dark)] pt-10 pb-[var(--nav-clearance)] lg:h-svh lg:overflow-hidden lg:pt-8 lg:pb-[calc(var(--nav-collapsed-height)+var(--nav-bottom-offset)+1.25rem)]"
    >
      {/* Semantic bracketed section title */}
      <Container className="relative z-10 shrink-0 pt-2">
        <h2
          id="work-heading"
          className="font-mono text-[clamp(1.1rem,1.8vw,1.5rem)] font-normal leading-none tracking-[0.04em] text-[#E8EDF5]"
        >
          [ Featured Projects ]
        </h2>
      </Container>

      {/* Horizontal exhibition viewport & track */}
      <div
        ref={viewportRef}
        tabIndex={0}
        role="region"
        aria-label="Featured projects horizontal gallery"
        className="my-auto w-full overflow-x-auto py-8 snap-x snap-mandatory focus-visible:outline-none lg:overflow-hidden lg:py-4 lg:snap-none"
      >
        <div
          ref={trackRef}
          className="flex w-max items-center gap-5 px-[var(--gutter)] sm:gap-8 lg:gap-0 lg:px-0 will-change-transform"
        >
          {PROJECT_EXHIBITS.map((project, index) => {
            const isActive = activeIndex === index;

            return (
              <div
                key={project.id}
                className="w-[86vw] max-w-[680px] shrink-0 snap-center lg:w-screen lg:max-w-none lg:snap-none"
              >
                <Container className="px-0 lg:px-[var(--gutter)]">
                  <article
                    id={project.id}
                    className={cn(
                      "group flex flex-col justify-between gap-8 lg:grid lg:h-[74svh] lg:grid-cols-12 lg:items-stretch lg:gap-10",
                    )}
                  >
                    {/* Left column: Vertically centered against the screenshot, aligned with title */}
                    <div className="flex flex-col justify-center gap-7 lg:col-span-4 lg:-ml-8 lg:py-2">
                      {/* Top group: Logo mark + Title, Category subtitle, pill badge */}
                      <div className="flex flex-col gap-3">
                        <div
                          className="flex items-center gap-3.5 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                          style={{
                            opacity: isActive ? 1 : 0.48,
                            transform: isActive
                              ? "translate3d(0, 0, 0)"
                              : "translate3d(0, 12px, 0)",
                            transitionDelay: isActive ? "40ms" : "0ms",
                          }}
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-lavender)]/25 bg-[var(--surface-dark-elevated)] p-2 sm:h-14 sm:w-14">
                            <ProjectLogoMark
                              variant={project.plateVariant}
                              className="h-full w-full"
                            />
                          </div>
                          <h3 className="text-[clamp(2.2rem,4vw,3.6rem)] font-normal leading-[0.98] tracking-[-0.03em] text-[#E8EDF5]">
                            {project.title}
                          </h3>
                        </div>

                        <p
                          className="text-[17px] font-light tracking-[-0.01em] text-[#8793A5] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[19px] motion-reduce:transition-none"
                          style={{
                            opacity: isActive ? 1 : 0.45,
                            transform: isActive
                              ? "translate3d(0, 0, 0)"
                              : "translate3d(0, 12px, 0)",
                            transitionDelay: isActive ? "90ms" : "0ms",
                          }}
                        >
                          {project.category}
                        </p>

                        {project.technologies[0] && (
                          <div
                            className="mt-1 flex flex-wrap items-center gap-2 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                            style={{
                              opacity: isActive ? 1 : 0.45,
                              transform: isActive
                                ? "translate3d(0, 0, 0)"
                                : "translate3d(0, 10px, 0)",
                              transitionDelay: isActive ? "140ms" : "0ms",
                            }}
                          >
                            <span className="inline-flex items-center rounded-lg border border-[#E8EDF5]/18 px-3 py-1 font-mono text-[12px] text-[#E8EDF5]/88">
                              {project.technologies[0]}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Bottom group anchored to bottom edge: About + description + links */}
                      <div
                        className="flex flex-col gap-4 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                        style={{
                          opacity: isActive ? 1 : 0.48,
                          transform: isActive
                            ? "translate3d(0, 0, 0)"
                            : "translate3d(0, 14px, 0)",
                          transitionDelay: isActive ? "190ms" : "0ms",
                        }}
                      >
                        <p className="font-mono text-[12px] font-medium text-[var(--accent-violet-bright)]">
                          About
                        </p>

                        <p className="max-w-sm text-[14.5px] leading-[1.65] text-[#9aa5b8]">
                          {project.description}
                        </p>

                        <div className="flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-[12px] text-[#8793A5]">
                          {project.technologies.slice(1).map((tech) => (
                            <span key={tech} className="inline-flex items-center gap-1.5">
                              <span
                                aria-hidden="true"
                                className="h-1 w-1 rounded-full bg-[var(--accent-violet)]/80"
                              />
                              <span>{tech}</span>
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-6 pt-1">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 border-b border-[var(--ink-dark)]/30 pb-1 text-[13px] font-medium text-[var(--ink-dark)] transition-colors hover:border-[var(--accent-violet-bright)] hover:text-[var(--accent-violet-bright)]"
                            >
                              <span>Live demo</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-[var(--accent-violet-bright)]"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 border-b border-[var(--ink-dark)]/20 pb-1 text-[13px] font-medium text-[var(--ink-dark-muted)] transition-colors hover:border-[var(--accent-violet-bright)] hover:text-[var(--ink-dark)]"
                            >
                              <span>GitHub</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right column: Tall edge-to-edge rounded screenshot */}
                    <div className="relative h-[46svh] min-h-[280px] sm:h-[54svh] lg:col-span-8 lg:h-full">
                      <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#0b0e14]">
                        <PixelSwapPlate exhibit={project} />
                      </div>
                    </div>
                  </article>
                </Container>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
