"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight, Globe } from "lucide-react";
import { GithubLogo } from "@phosphor-icons/react";
import { sharedGalaxy } from "@/components/journey/components/SharedGalaxyStage";
import { Container } from "@/components/shared/Container";
import {
  ARCHIVE_EXHIBITS,
  type ArchiveExhibit,
} from "@/components/archive-index/data/archiveProjects";
import { gsap, useGSAP } from "@/lib/gsap";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
}

function ArchiveCardContent({
  exhibit,
}: {
  exhibit: ArchiveExhibit;
}) {
  return (
    <article
      id={exhibit.id}
      className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl border shadow-[var(--shadow-cosmic-card)] lg:grid lg:grid-cols-12 lg:items-stretch"
      style={{
        borderColor: exhibit.accentBorder,
        background: exhibit.surfaceGradient,
      }}
    >
      {/* Left editorial details */}
      <div className="relative z-10 flex flex-col justify-between gap-5 p-6 sm:p-7 lg:col-span-4 lg:p-8 xl:p-9">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3 font-mono text-[12px]">
            <span style={{ color: exhibit.accentHex }}>{exhibit.number}</span>
            <span
              aria-hidden="true"
              className="h-px w-6"
              style={{ backgroundColor: exhibit.accentBorder }}
            />
            <span className="text-[#8793A5]">{exhibit.mood}</span>
          </div>

          <h3 className="text-[clamp(2rem,3.4vw,3.15rem)] font-normal leading-[0.98] tracking-[-0.03em] text-[#E8EDF5]">
            {exhibit.title}
          </h3>

          <p className="max-w-md text-[14px] leading-[1.6] text-[#9aa5b8]">
            {exhibit.description}
          </p>
        </div>

        <div className="flex flex-col gap-3.5 border-t border-[#E8EDF5]/10 pt-3.5">
          {exhibit.technologies.length > 0 && (
            <ul
              aria-label={`${exhibit.title} technologies`}
              className="flex flex-wrap gap-2 font-mono text-[12px]"
            >
              {exhibit.technologies.map((tech) => (
                <li
                  key={tech}
                  className="rounded-lg border border-[#E8EDF5]/12 bg-[#ffffff]/[0.02] px-2.5 py-1 text-[#cbd5e1]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-5">
            {exhibit.liveUrl ? (
              <a
                href={exhibit.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-b pb-1 text-[13px] font-medium text-[#E8EDF5] transition-opacity hover:opacity-80"
                style={{ borderColor: exhibit.accentHex }}
              >
                <Globe
                  className="h-3.5 w-3.5"
                  strokeWidth={1.5}
                  style={{ color: exhibit.accentHex }}
                  aria-hidden="true"
                />
                <span>Live demo</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5"
                  strokeWidth={1.5}
                  style={{ color: exhibit.accentHex }}
                  aria-hidden="true"
                />
              </a>
            ) : (
              <span
                aria-disabled="true"
                title="Live link pending"
                className="inline-flex items-center gap-2 text-[12px] text-[#8793A5]"
              >
                <Globe className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Live link pending</span>
              </span>
            )}

            {exhibit.githubUrl ? (
              <a
                href={exhibit.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-b pb-1 text-[13px] font-medium text-[#E8EDF5] transition-opacity hover:opacity-80"
                style={{ borderColor: exhibit.accentHex }}
              >
                <GithubLogo
                  className="h-3.5 w-3.5"
                  style={{ color: exhibit.accentHex }}
                  aria-hidden="true"
                />
                <span>GitHub</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5"
                  strokeWidth={1.5}
                  style={{ color: exhibit.accentHex }}
                  aria-hidden="true"
                />
              </a>
            ) : (
              <span
                aria-disabled="true"
                title="GitHub repository link pending"
                className="inline-flex items-center gap-2 text-[12px] text-[#8793A5]"
              >
                <GithubLogo className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub pending</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right visual exhibit screenshot area */}
      <div className="relative min-h-[210px] flex-1 p-4 pt-0 sm:min-h-[240px] sm:p-5 sm:pt-0 lg:col-span-8 lg:p-5 lg:pl-0">
        {exhibit.imageSrc ? (
          <div className="relative h-full min-h-[200px] w-full overflow-hidden rounded-xl border border-[#E8EDF5]/10 bg-[#070709]">
            <Image
              src={exhibit.imageSrc}
              alt={exhibit.imageAlt ?? `${exhibit.title} screenshot`}
              fill
              sizes="(min-width: 1024px) 64vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : (
          /* Honest minimal CarbonTwin placeholder unified under Galaxy Dreams palette */
          <div className="relative flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border border-dashed border-[var(--accent-lavender)]/28 bg-[var(--surface-dark)]/80">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage:
                  "radial-gradient(oklch(0.74 0.09 306 / 0.65) 1px, transparent 1px)",
                backgroundSize: "26px 26px",
              }}
            />
            <span className="relative font-mono text-[12px] text-[var(--accent-lavender)]">
              CarbonTwin · Exhibit 03
            </span>
            <span className="relative max-w-xs text-center text-[13px] text-[var(--ink-dark-muted)]">
              Awaiting application screenshot
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * Projects Archive — Layered Cosmic Stacking Exhibition
 *
 * Single pinned GSAP ScrollTrigger choreography on desktop:
 *  - 0.00 -> 0.16: Full-width [ PROJECTS ARCHIVE ] title shrinks smoothly into top-left header
 *  - 0.13 -> 0.28: First card (RetailIQ) slides up from the bottom; Nexa peeks below
 *  - 0.28 -> 0.50: Nexa glides up to stack over RetailIQ (RetailIQ pushed subtly up, ~1/3 visible)
 *  - 0.52 -> 0.72: CarbonTwin glides up to stack over Nexa (RetailIQ & Nexa visible behind)
 *  - 0.75 -> 1.00: All three cards converge toward the center and dissolve cleanly
 *                  into JourneySection (#04060b).
 */
export function ArchiveIndex() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const handoffRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      const heading = headingRef.current;
      if (!stage || !heading) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        let restLeft = 0;
        let restW = 1;
        let stageW = 1;
        let introScale = 3.2;

        const measureHeading = () => {
          const prevTransform = heading.style.transform;
          heading.style.transform = "translate3d(0, 0, 0) scale(1)";
          const sRect = stage.getBoundingClientRect();
          const hRect = heading.getBoundingClientRect();
          stageW = sRect.width || window.innerWidth;
          restLeft = hRect.left - sRect.left;
          restW = hRect.width || 1;
          introScale = Math.min(12, Math.max(1.8, (stageW * 0.96) / restW));
          heading.style.transform = prevTransform;
        };

        const apply = (p: number, isActive = false) => {
          // Intro title shrink: full viewport width -> original top-left header (vertical position unchanged)
          const titleShrink = smoothstep(0.0, 0.2, p);
          const titleScale = introScale * (1 - titleShrink) + 1 * titleShrink;
          const centeredLeft = (stageW - restW * titleScale) / 2;
          const tx = (centeredLeft - restLeft) * (1 - titleShrink);
          heading.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${titleScale.toFixed(3)})`;

          // First card (RetailIQ) starts with breathing room beneath the full-width title (26svh) and glides up to 12svh as title shrinks
          const firstIn = titleShrink;

          // Stacking progress windows (continuous scroll feel)
          const nexaIn = smoothstep(0.24, 0.48, p);
          const carbonIn = smoothstep(0.5, 0.72, p);

          // Convergence window runs right to the section boundary (zero dead pause)
          const converge = smoothstep(0.75, 1.0, p);
          const convergeEase = converge * converge * (3 - 2 * converge);
          const cardFadeOut = 1 - smoothstep(0.81, 0.92, p);

          // Fade section header gently out as cards converge
          if (headerRef.current) {
            headerRef.current.style.opacity = (
              1 - smoothstep(0.73, 0.84, p)
            ).toFixed(3);
          }

          // Card 0: RetailIQ (Amber)
          // Starts at 26svh beneath the full-width title -> glides to 12svh as title shrinks
          // -> subtly pushed up to 6svh (Nexa stacks at 24svh)
          // -> subtly pushed up to 4svh (CarbonTwin stacks over Nexa)
          const c0 = cardRefs.current[0];
          if (c0) {
            const stackTop = 26 - firstIn * 14 - nexaIn * 6 - carbonIn * 2;
            const stackScale = 1 - nexaIn * 0.08 - carbonIn * 0.07;
            const scale = stackScale * (1 - convergeEase * 0.8);
            const targetCenterTop = 50 - 28 * scale;
            const top =
              stackTop * (1 - convergeEase) + targetCenterTop * convergeEase;
            const baseOp = 1 - nexaIn * 0.24 - carbonIn * 0.26;
            c0.style.transform = `translate3d(-50%, ${top.toFixed(2)}svh, 0) scale(${scale.toFixed(3)})`;
            c0.style.opacity = (baseOp * cardFadeOut).toFixed(3);
          }

          // Card 1: Nexa (Violet)
          // Peeks below RetailIQ (92svh -> 78svh, spaced 10svh below) -> glides up to 24svh
          // -> subtly pushed up to 21svh (CarbonTwin stacks at 38svh)
          const c1 = cardRefs.current[1];
          if (c1) {
            const stackTop = 92 - firstIn * 14 - nexaIn * 54 - carbonIn * 3;
            const stackScale = 1 - carbonIn * 0.08;
            const scale = stackScale * (1 - convergeEase * 0.82);
            const targetCenterTop = 50 - 28 * scale;
            const top =
              stackTop * (1 - convergeEase) + targetCenterTop * convergeEase;
            const baseOp = 1 - carbonIn * 0.24;
            c1.style.transform = `translate3d(-50%, ${top.toFixed(2)}svh, 0) scale(${scale.toFixed(3)})`;
            c1.style.opacity = (baseOp * cardFadeOut).toFixed(3);
          }

          // Card 2: CarbonTwin (Cyan)
          // Enters spaced 10svh below Nexa (158svh -> 144svh -> 90svh) -> glides up to 38svh
          const c2 = cardRefs.current[2];
          if (c2) {
            const stackTop = 158 - firstIn * 14 - nexaIn * 54 - carbonIn * 52;
            const scale = 1 - convergeEase * 0.84;
            const targetCenterTop = 50 - 28 * scale;
            const top =
              stackTop * (1 - convergeEase) + targetCenterTop * convergeEase;
            c2.style.transform = `translate3d(-50%, ${top.toFixed(2)}svh, 0) scale(${scale.toFixed(3)})`;
            c2.style.opacity = cardFadeOut.toFixed(3);
          }

          // Fade per-project accent glows cleanly into the galaxy handoff during convergence
          const accentFade = 1 - smoothstep(0.73, 0.87, p);
          stage.querySelectorAll<HTMLElement>("[data-accent-glow]").forEach((el) => {
            el.style.opacity = accentFade.toFixed(3);
          });

          // Pre-mount shared WebGL2 Galaxy ahead of convergence so expansion has zero hitch
          if (isActive && p >= 0.35) {
            sharedGalaxy.prepare();
          }

          // Drive the single shared Galaxy (HyperspaceScene) outward from center (50% 50%)
          // simultaneously as the 3 cards shrink inward — ONLY while ArchiveIndex is active
          if (isActive) {
            const gEase = 1 - Math.pow(1 - converge, 2.2);
            sharedGalaxy.speedRef.current = 0.22 + converge * 0.48;
            sharedGalaxy.progressRef.current = 0;
            sharedGalaxy.directionRef.current = 1;
            if (gEase <= 0.002) {
              sharedGalaxy.setPortal({
                active: false,
                opacity: 0,
                clipPath: "circle(0% at 50% 50%)",
                transform: "scale(0.88)",
              });
            } else {
              const r = gEase * 86;
              sharedGalaxy.setPortal({
                active: true,
                opacity: Math.min(1, gEase * 2.4),
                clipPath:
                  gEase >= 0.995 ? "none" : `circle(${r.toFixed(2)}% at 50% 50%)`,
                transform: `scale(${(0.88 + gEase * 0.12).toFixed(3)})`,
              });
            }
          }

          // Keep the expanded galaxy crisp right into Journey
          if (handoffRef.current) {
            handoffRef.current.style.opacity = "0";
          }
        };

        measureHeading();
        apply(0);

        const st = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.max(window.innerHeight * 3.8, 3000)}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: [0, 0.24, 0.48, 0.72, 1],
              duration: { min: 0.25, max: 0.55 },
              delay: 0.14,
              ease: "power2.out",
            },
            onRefreshInit: measureHeading,
            onUpdate: (self) => apply(self.progress, self.isActive),
            onLeaveBack: () =>
              sharedGalaxy.setPortal({
                active: false,
                opacity: 0,
                clipPath: "circle(0% at 50% 50%)",
                transform: "scale(0.88)",
              }),
          },
        });

        return () => {
          st.scrollTrigger?.kill();
          st.kill();
          gsap.set(heading, { clearProps: "transform" });
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="additional-work"
      data-theme="dark"
      aria-labelledby="additional-work-heading"
      className="theme-dark atmosphere-archive relative bg-[var(--surface-dark)] text-[var(--ink-dark)]"
    >
      {/* Shared subtle cosmic starfield (zero colored corner washes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage:
              "radial-gradient(1px 1px at 12% 18%, rgba(232,237,245,0.9), transparent), radial-gradient(1px 1px at 28% 72%, rgba(147,197,253,0.75), transparent), radial-gradient(1.5px 1.5px at 48% 14%, rgba(224,242,255,0.85), transparent), radial-gradient(1px 1px at 66% 64%, rgba(147,197,253,0.7), transparent), radial-gradient(1px 1px at 84% 28%, rgba(232,237,245,0.8), transparent), radial-gradient(1px 1px at 90% 82%, rgba(96,165,250,0.65), transparent), radial-gradient(1px 1px at 18% 88%, rgba(232,237,245,0.6), transparent)",
          }}
        />
      </div>

      {/* Desktop pinned layered cosmic stacking exhibition + built-in convergence to Journey */}
      <div
        ref={stageRef}
        className="relative hidden h-svh w-full overflow-hidden lg:block"
      >
        <Container className="relative z-20 pt-8">
          <div ref={headerRef} className="will-change-[opacity]">
            <h2
              ref={headingRef}
              id="additional-work-heading"
              className="inline-block origin-top-left whitespace-nowrap font-mono text-[clamp(1.1rem,1.8vw,1.5rem)] font-normal leading-none tracking-[0.04em] text-[#E8EDF5] will-change-transform"
            >
              [ Projects Archive ]
            </h2>
          </div>
        </Container>

        {/* Layered stacking viewport */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {ARCHIVE_EXHIBITS.map((exhibit, idx) => (
            <div
              key={exhibit.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="pointer-events-auto absolute left-1/2 top-0 h-[clamp(390px,56svh,560px)] w-[calc(100vw-3rem)] max-w-[1680px] origin-top will-change-[transform,opacity] xl:w-[calc(100vw-4rem)]"
              style={{
                zIndex: 10 + idx,
                transform: `translate3d(-50%, ${idx === 0 ? 26 : idx === 1 ? 92 : 158}svh, 0)`,
                opacity: 1,
              }}
            >
              <ArchiveCardContent exhibit={exhibit} />
            </div>
          ))}
        </div>

        {/* Seamless melt into Journey's #04060b canvas */}
        <div
          ref={handoffRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[32] bg-[#04060b] opacity-0 will-change-[opacity]"
        />
      </div>

      {/* Mobile / Tablet: clean unpinned vertical stack of the three cosmic exhibits */}
      <div className="relative z-10 py-20 lg:hidden">
        <Container className="flex flex-col gap-10">
          <h2 className="font-mono text-[13px] font-medium uppercase tracking-[0.22em] text-[#E8EDF5]">
            [ PROJECTS ARCHIVE ]
          </h2>
          <div className="flex flex-col gap-8">
            {ARCHIVE_EXHIBITS.map((exhibit) => (
              <ArchiveCardContent key={exhibit.id} exhibit={exhibit} />
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
}
