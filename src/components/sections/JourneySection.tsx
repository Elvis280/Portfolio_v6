"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  ContactEmailCapsule,
  ContactHeadline,
  ContactSocialRail,
} from "@/components/contact/ContactPanel";
import {
  buildCheckpointWindows,
  computeCheckpointState,
  computeEntryBox,
  computeIntroState,
  computeOutroState,
  computeSpaceTravelState,
  computeTunnelSpeed,
  getSnapPoints,
} from "@/components/journey/animations/journeyTimeline";
import { CheckpointSpread } from "@/components/journey/components/CheckpointSpread";
import { JourneyBottomBar } from "@/components/journey/components/JourneyBottomBar";
import { JourneyIntro } from "@/components/journey/components/JourneyIntro";
import { sharedGalaxy } from "@/components/journey/components/SharedGalaxyStage";
import { JOURNEY_MILESTONES } from "@/components/journey/data/milestones";
import { Container } from "@/components/shared/Container";
import { gsap, useGSAP } from "@/lib/gsap";

const DynamicHyperspaceScene = dynamic(
  () =>
    import("@/components/journey/components/HyperspaceScene").then(
      (mod) => mod.HyperspaceScene,
    ),
  { ssr: false },
);

const DynamicEarthCanvas = dynamic(
  () =>
    import("@/components/contact/earth/EarthCanvas").then(
      (mod) => mod.EarthCanvas,
    ),
  { ssr: false },
);

const TOTAL = JOURNEY_MILESTONES.length;
const WINDOWS = buildCheckpointWindows(TOTAL);

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const entryBoxRef = useRef<HTMLDivElement>(null);
  const exitSealRef = useRef<HTMLDivElement>(null);
  const warpGlowRef = useRef<HTMLDivElement>(null);
  const exitGlobeRef = useRef<HTMLDivElement>(null);
  const exitContactRef = useRef<HTMLDivElement>(null);
  const headlineWrapRef = useRef<HTMLDivElement>(null);
  const leftRailWrapRef = useRef<HTMLDivElement>(null);
  const rightRailWrapRef = useRef<HTMLDivElement>(null);
  const emailWrapRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef(0.7);
  const progressRef = useRef(0);
  const directionRef = useRef(1);
  const spreadRefs = useRef<(HTMLDivElement | null)[]>([]);
  const beaconRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const reducedMotion = false;

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");

    const update = () => {
      setIsDesktop(mqDesktop.matches);
    };
    update();

    mqDesktop.addEventListener("change", update);
    return () => {
      mqDesktop.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      const mm = gsap.matchMedia();

      // Desktop: lock scroll immediately on arrival -> intro fade in/pause/fade out -> hyperspace -> editorial spreads
      mm.add(
        "(min-width: 1024px)",
        () => {
          const applyProgress = (p: number, isActive = false) => {
            progressRef.current = p;
            speedRef.current = computeTunnelSpeed(p, WINDOWS);

            // Centered editorial intro sequence: clip-reveal in -> pause -> clip out
            const intro = computeIntroState(p);
            if (introRef.current) {
              const introClip = (1 - intro.opacity) * 50;
              introRef.current.style.clipPath =
                introClip > 0.1
                  ? `inset(${introClip.toFixed(2)}% 0% ${introClip.toFixed(2)}% 0%)`
                  : "none";
              introRef.current.style.opacity = intro.opacity.toFixed(3);
              introRef.current.style.transform = `scale(${intro.scale.toFixed(3)})`;
              introRef.current.style.visibility =
                intro.opacity > 0.01 ? "visible" : "hidden";
            }

            // 5-Phase continuous space-travel sequence:
            // Departure -> Warp -> Emergence -> Approach -> Arrival
            const travel = computeSpaceTravelState(p);

            // Drive the single shared Galaxy ONLY while Journey's ScrollTrigger is active
            // (prevents initial mount call at p=0 from turning it on over Hero/Toolbox/Projects)
            const warpReveal = Math.min(1, Math.max(0, (p - 0.02) / 0.06));
            if (isActive) {
              sharedGalaxy.speedRef.current = speedRef.current;
              sharedGalaxy.progressRef.current = p;
              sharedGalaxy.directionRef.current = directionRef.current;
              sharedGalaxy.setPortal({
                active: travel.tunnelOpacity > 0.01,
                opacity: travel.tunnelOpacity,
                clipPath: "none",
                transform: "none",
              });
            }

            if (warpGlowRef.current) {
              warpGlowRef.current.style.opacity =
                travel.warpFlash.toFixed(3);
              const flashScale = 0.75 + travel.warpSurge * 0.9;
              warpGlowRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${flashScale.toFixed(3)})`;
            }

            if (exitSealRef.current) {
              exitSealRef.current.style.opacity =
                travel.backdropOpacity.toFixed(3);
            }

            // Distant FULL spherical Earth emerges at center via real 3D camera zoom (z=16 -> z=5.95),
            // gliding down into the upper-half horizon and softly blending its lower half only upon settlement.
            if (exitGlobeRef.current) {
              exitGlobeRef.current.style.opacity =
                travel.earthOpacity.toFixed(3);
              exitGlobeRef.current.style.transform = "translate3d(0, 0, 0)";
              exitGlobeRef.current.style.visibility =
                travel.earthOpacity > 0.01 ? "visible" : "hidden";

              const mT = Math.min(1, Math.max(0, (p - 0.915) / 0.04));
              const settleFade = mT * mT * (3 - 2 * mT);
              if (settleFade <= 0.01) {
                exitGlobeRef.current.style.maskImage = "none";
                exitGlobeRef.current.style.webkitMaskImage = "none";
              } else {
                const solidStop = 100 - settleFade * 42; // 100% -> 58%
                const midStop = 100 - settleFade * 22; // 100% -> 78%
                const midAlpha = 1 - settleFade * 0.55; // 1.0 -> 0.45
                const endAlpha = 1 - settleFade; // 1.0 -> 0.0
                const mask = `linear-gradient(to bottom, #000 0%, #000 ${solidStop.toFixed(1)}%, rgba(0,0,0,${midAlpha.toFixed(2)}) ${midStop.toFixed(1)}%, rgba(0,0,0,${endAlpha.toFixed(2)}) 98%)`;
                exitGlobeRef.current.style.maskImage = mask;
                exitGlobeRef.current.style.webkitMaskImage = mask;
              }
            }

            // Sequential Arrival UI reveal
            const uiActive = travel.headlineOpacity > 0.01;
            if (exitContactRef.current) {
              exitContactRef.current.style.opacity = uiActive ? "1" : "0";
              exitContactRef.current.style.visibility = uiActive
                ? "visible"
                : "hidden";
            }

            if (headlineWrapRef.current) {
              const y = (1 - travel.headlineOpacity) * 18;
              headlineWrapRef.current.style.opacity =
                travel.headlineOpacity.toFixed(3);
              headlineWrapRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
            }

            if (leftRailWrapRef.current) {
              const x = (1 - travel.railsOpacity) * -20;
              leftRailWrapRef.current.style.opacity =
                travel.railsOpacity.toFixed(3);
              leftRailWrapRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
            }

            if (rightRailWrapRef.current) {
              const x = (1 - travel.railsOpacity) * 20;
              rightRailWrapRef.current.style.opacity =
                travel.railsOpacity.toFixed(3);
              rightRailWrapRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
            }

            if (emailWrapRef.current) {
              const y = (1 - travel.emailOpacity) * 16;
              emailWrapRef.current.style.opacity =
                travel.emailOpacity.toFixed(3);
              emailWrapRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
            }

            // Centered closing outro clip-reveals calmly after the final checkpoint
            const outro = computeOutroState(p);
            if (outroRef.current) {
              const outroClip = (1 - outro.opacity) * 50;
              outroRef.current.style.clipPath =
                outroClip > 0.1
                  ? `inset(${outroClip.toFixed(2)}% 0% ${outroClip.toFixed(2)}% 0%)`
                  : "none";
              outroRef.current.style.opacity = outro.opacity.toFixed(3);
              outroRef.current.style.transform = `scale(${outro.scale.toFixed(3)})`;
              outroRef.current.style.visibility =
                outro.opacity > 0.01 ? "visible" : "hidden";
            }

            // Show quiet bottom bar during checkpoints, fade out cleanly right after Checkpoint 4 exits
            const outroFade = Math.min(1, Math.max(0, (p - 0.61) / 0.035));
            const chromeOpacity = warpReveal * (1 - outroFade);
            if (chromeRef.current) {
              chromeRef.current.style.opacity = chromeOpacity.toFixed(3);
              chromeRef.current.style.visibility =
                chromeOpacity > 0.01 ? "visible" : "hidden";
            }

            // Entry: crisp box clip-reveal opening to fill the viewport (exit is handled by calm obsidian dissolve)
            const entry = computeEntryBox(p);
            if (entryBoxRef.current) {
              if (entry.active && (entry.insetY > 0.1 || entry.insetX > 0.1)) {
                entryBoxRef.current.style.clipPath = `inset(${entry.insetY.toFixed(2)}% ${entry.insetX.toFixed(2)}% ${entry.insetY.toFixed(2)}% ${entry.insetX.toFixed(2)}% round ${entry.boxRadius.toFixed(1)}px)`;
                entryBoxRef.current.style.transform = `scale(${entry.scale.toFixed(3)})`;
              } else {
                entryBoxRef.current.style.clipPath = "none";
                entryBoxRef.current.style.transform = "none";
              }
            }

            let bestIndex = 0;
            let bestVisibility = -1;
            let beaconBoost = 0;

            for (let i = 0; i < WINDOWS.length; i++) {
              const { visibility, enterT, exitT } = computeCheckpointState(
                p,
                WINDOWS[i],
              );

              if (visibility > bestVisibility) {
                bestVisibility = visibility;
                bestIndex = i;
              }

              // Distant electric-blue glow swells ahead of each approaching checkpoint
              const approach = Math.sin(enterT * Math.PI) * (1 - exitT);
              beaconBoost = Math.max(beaconBoost, approach);

              const spreadEl = spreadRefs.current[i];
              if (spreadEl) {
                const yOffset = (1 - enterT) * 18 - exitT * 14;
                const scale = 0.985 + visibility * 0.015;
                // Cinematic vertical clip-reveal wipe on entry & clean upward clip on exit
                const clipBottom = (1 - enterT) * 100;
                const clipTop = exitT * 100;
                spreadEl.style.clipPath =
                  clipTop > 0.1 || clipBottom > 0.1
                    ? `inset(${clipTop.toFixed(2)}% 0% ${clipBottom.toFixed(2)}% 0%)`
                    : "none";
                spreadEl.style.opacity = Math.min(
                  1,
                  visibility * 1.15,
                ).toFixed(3);
                spreadEl.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
                spreadEl.style.pointerEvents =
                  visibility > 0.35 ? "auto" : "none";
                spreadEl.style.visibility =
                  visibility > 0.01 ? "visible" : "hidden";
              }
            }

            if (beaconRef.current) {
              const phase = p * Math.PI * 3.4;
              const shiftX = Math.sin(phase) * 72;
              const shiftY = Math.sin(phase * 0.65 + 0.8) * 34;
              beaconRef.current.style.opacity = (
                warpReveal *
                Math.max(0, 1 - travel.backdropOpacity) *
                (0.24 + beaconBoost * 0.48)
              ).toFixed(3);
              beaconRef.current.style.transform = `translate3d(calc(-50% + ${shiftX.toFixed(1)}px), calc(-50% + ${shiftY.toFixed(1)}px), 0) scale(${(0.85 + beaconBoost * 0.4).toFixed(3)})`;
            }

            setActiveIndex((prev) => (prev === bestIndex ? prev : bestIndex));
          };

          applyProgress(0);

          const st = gsap.timeline({
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: () => `+=${Math.max(window.innerHeight * 7.2, 5400)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.45,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              snap: {
                snapTo: getSnapPoints(WINDOWS),
                duration: { min: 0.25, max: 0.55 },
                delay: 0.14,
                ease: "power2.out",
              },
              onUpdate: (self) => {
                if (self.direction !== 0) {
                  directionRef.current = self.direction;
                }
                applyProgress(self.progress, self.isActive);
              },
              onLeave: () =>
                sharedGalaxy.setPortal({
                  active: false,
                  opacity: 0,
                  clipPath: "circle(0% at 50% 50%)",
                  transform: "scale(0.88)",
                }),
            },
          });

          return () => {
            sharedGalaxy.setPortal({
              active: false,
              opacity: 0,
              clipPath: "circle(0% at 50% 50%)",
              transform: "scale(0.88)",
            });
            st.scrollTrigger?.kill();
            st.kill();
          };
        },
      );

      // Mobile / Tablet: natural unpinned scroll with crisp one-shot clip-reveal entrances (no snap)
      mm.add(
        "(max-width: 1023px)",
        () => {
          const spreads = gsap.utils.toArray<HTMLElement>(
            sectionRef.current?.querySelectorAll("[data-mobile-spread]") ?? [],
          );
          const tweens = spreads.map((el) =>
            gsap.fromTo(
              el,
              {
                opacity: 0,
                y: 20,
                clipPath: "inset(0% 0% 18% 0%)",
              },
              {
                opacity: 1,
                y: 0,
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.6,
                ease: "power3.out",
                clearProps: "clipPath,transform",
                scrollTrigger: {
                  trigger: el,
                  start: "top 86%",
                  toggleActions: "play none none none",
                },
              },
            ),
          );

          return () => {
            tweens.forEach((tw) => {
              tw.scrollTrigger?.kill();
              tw.kill();
            });
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    {
      scope: sectionRef,
      dependencies: [isDesktop, reducedMotion],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={sectionRef}
      id="journey"
      data-theme="dark"
      aria-labelledby="journey-heading"
      className="relative bg-[#080808] text-[#F4F3EF]"
    >
      {isDesktop && !reducedMotion ? (
        <div
          ref={stageRef}
          className="relative z-[10] h-svh w-full overflow-hidden bg-transparent"
        >
          {/* Entire Journey hyperspace stage (shares the single WebGL Galaxy layer behind it at z-[5]) */}
          <div
            ref={entryBoxRef}
            className="relative z-[10] h-full w-full overflow-hidden bg-transparent"
          >
            {/* Restrained warm/electric atmospheric tint softening the photographic zone */}
            <div
              ref={beaconRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-none"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(124, 181, 255, 0.26) 0%, rgba(57, 139, 255, 0.08) 44%, transparent 72%)",
              }}
            />

            {/* Centered Intro sequence: fade in -> pause -> fade out in center */}
            <div
              ref={introRef}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 text-center will-change-[transform,opacity]"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <div className="max-w-3xl">
                <p className="font-mono text-[12px] text-[var(--accent-violet-bright)]">
                  03 / The journey
                </p>
                <h2
                  id="journey-heading"
                  className="mt-4 text-[clamp(2.25rem,5vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.03em] text-[#F4F3EF]"
                >
                  Every step led somewhere
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#F4F3EF]/72 sm:text-base">
                  A timeline of the experiences, people, and ideas that shaped the
                  way I build
                </p>
              </div>
            </div>

            {/* B + C. Editorial Split + Borderless Film Archive spreads */}
            <div className="pointer-events-none relative z-10 flex h-full items-center">
              <Container className="relative h-full">
                {JOURNEY_MILESTONES.map((milestone, idx) => (
                  <div
                    key={milestone.id}
                    ref={(el) => {
                      spreadRefs.current[idx] = el;
                    }}
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 sm:px-8 lg:px-10 will-change-[transform,opacity,filter]"
                    style={{ opacity: 0, visibility: "hidden" }}
                  >
                    <CheckpointSpread milestone={milestone} />
                  </div>
                ))}
              </Container>
            </div>

            {/* Centered Closing Outro: fades in calmly after the final checkpoint */}
            <div
              ref={outroRef}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 text-center will-change-[transform,opacity]"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <div className="max-w-3xl">
                <p className="font-mono text-[12px] text-[var(--accent-violet-bright)]">
                  To be continued
                </p>
                <h3 className="mt-4 text-[clamp(2.4rem,5.4vw,4.75rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[var(--ink-dark)]">
                  The journey{" "}
                  <span className="font-medium text-[var(--accent-violet-bright)]">continues</span>
                </h3>
                <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#F4F3EF]/72 sm:text-base">
                  Many more chapters, ideas, and things yet to come
                </p>
              </div>
            </div>

            {/* D. Bottom segmented progress bar (01 / 04) & scroll cue */}
            <div
              ref={chromeRef}
              className="pointer-events-none absolute inset-x-0 bottom-7 z-20 will-change-[opacity]"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <Container>
                <JourneyBottomBar activeIndex={activeIndex} total={TOTAL} />
              </Container>
            </div>

            {/* Phase 2 peak blue-white vanishing-point warp glow */}
            <div
              ref={warpGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-[23] h-[520px] w-[520px] rounded-full opacity-0 blur-3xl will-change-[opacity,transform]"
              style={{
                background:
                  "radial-gradient(circle at center in oklch, oklch(0.68 0.16 296 / 0.56) 0%, oklch(0.5 0.2 292 / 0.26) 36%, oklch(0.28 0.08 268 / 0.1) 62%, transparent 80%)",
                transform: "translate3d(-50%, -50%, 0) scale(0.75)",
              }}
            />

            {/* Phase 3: Locked dark celestial background revealed as warp trails disperse */}
            <div
              ref={exitSealRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[24] bg-[#04060b] bg-cover bg-center bg-no-repeat opacity-0 will-change-[opacity]"
              style={{ backgroundImage: "url('/images/contact-bg.webp')" }}
            />

            {/* Phase 5: Sequential Arrival UI (Headline -> Curly-brace rails -> Email capsule) */}
            <div
              ref={exitContactRef}
              className="pointer-events-none absolute inset-0 z-[29] flex flex-col justify-between"
              style={{ opacity: 0, visibility: "hidden" }}
            >
              <Container className="relative z-10 flex h-full flex-col justify-between pb-[calc(var(--nav-collapsed-height)+var(--nav-bottom-offset)+1.25rem)] pt-10 lg:pt-12">
                {/* 1. Centered editorial headline */}
                <div
                  ref={headlineWrapRef}
                  className="mx-auto max-w-2xl text-center will-change-[opacity,transform]"
                  style={{ opacity: 0 }}
                >
                  <ContactHeadline />
                </div>

                {/* 2. Symmetrical curly-brace social rails flanking the Earth */}
                <div className="relative grid flex-1 grid-cols-12 items-start gap-6 pt-12 lg:pt-16">
                  <div
                    ref={leftRailWrapRef}
                    className="col-span-3 flex items-center justify-start will-change-[opacity,transform]"
                    style={{ opacity: 0 }}
                  >
                    <ContactSocialRail variant="orbital" side="left" />
                  </div>

                  {/* Clear central breathing lane for the 3D Earth & Lucknow marker */}
                  <div className="col-span-6" aria-hidden="true" />

                  <div
                    ref={rightRailWrapRef}
                    className="col-span-3 flex items-center justify-end will-change-[opacity,transform]"
                    style={{ opacity: 0 }}
                  >
                    <ContactSocialRail variant="orbital" side="right" />
                  </div>
                </div>

                {/* 3. Centered email capsule */}
                <div
                  ref={emailWrapRef}
                  className="flex justify-center pb-2 will-change-[opacity,transform]"
                  style={{ opacity: 0 }}
                >
                  <ContactEmailCapsule />
                </div>
              </Container>
            </div>

            {/* Earth emerges as a full sphere, blending its lower half only upon final settlement */}
            <div
              ref={exitGlobeRef}
              className="pointer-events-none absolute inset-0 z-[28] opacity-0 will-change-[opacity,transform]"
              style={{
                visibility: "hidden",
              }}
            >
              <DynamicEarthCanvas
                className="h-full w-full"
                scrollProgressRef={progressRef}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Mobile / Tablet / Reduced-motion: unpinned readable editorial sequence */
        <>
          <JourneyIntro />
          <div className="relative overflow-hidden bg-[#04060b] py-12 pb-24">
            {!reducedMotion && (
              <div className="pointer-events-none absolute inset-0 z-0 opacity-55">
                <DynamicHyperspaceScene speedRef={speedRef} simplified />
              </div>
            )}

            <Container className="relative z-10 space-y-14">
              {JOURNEY_MILESTONES.map((milestone) => (
                <div key={milestone.id} data-mobile-spread>
                  <CheckpointSpread milestone={milestone} />
                </div>
              ))}

              <div
                data-mobile-spread
                className="border-t border-[#F4F3EF]/10 pt-14 text-center"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#e6b398]/85">
                  TO BE CONTINUED
                </p>
                <h3
                  className="mt-4 text-[clamp(2.4rem,6vw,4rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#F4F3EF]"
                  style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
                >
                  The journey{" "}
                  <span className="italic text-[#e6b398]">continues.</span>
                </h3>
                <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#F4F3EF]/70">
                  Many more chapters, ideas, and things yet to come.
                </p>
              </div>
            </Container>
          </div>
        </>
      )}
    </section>
  );
}
