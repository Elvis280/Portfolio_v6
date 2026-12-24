"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers, MapPin } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { PROFILE } from "@/data/profile";
import { gsap, useGSAP } from "@/lib/gsap";

const DynamicPortraitCanvas = dynamic(
  () => import("@/components/about/PortraitCanvas"),
  { ssr: false },
);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [isDesktop, setIsDesktop] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setIsDesktop(mqDesktop.matches);
      setReducedMotion(mqReduce.matches);
      if (mqReduce.matches) {
        progress.current = 1;
      }
    };
    update();

    mqDesktop.addEventListener("change", update);
    mqReduce.addEventListener("change", update);
    return () => {
      mqDesktop.removeEventListener("change", update);
      mqReduce.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const card = cardRef.current;
      const canvasWrap = canvasWrapRef.current;
      if (!section || !card) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        progress.current = 0;

        // Start converging early — right as the user begins scrolling from Hero (#home)
        const hero = document.getElementById("home");
        gsap.to(progress, {
          current: 1,
          ease: "none",
          scrollTrigger: {
            trigger: hero ?? section,
            start: hero ? "top top" : "top bottom",
            endTrigger: section,
            end: "48% bottom",
            scrub: 0.75,
          },
        });

        // Fade fixed particle canvas cleanly out when leaving About into Selected Work
        if (canvasWrap) {
          gsap.fromTo(
            canvasWrap,
            { opacity: 1 },
            {
              opacity: 0,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "78% bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        gsap.fromTo(
          card,
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "30% top",
              end: "55% top",
              scrub: 0.6,
            },
          },
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        progress.current = 1;
        gsap.set(card, { opacity: 1, y: 0 });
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
      id="about"
      data-theme="dark"
      aria-labelledby="about-heading"
      className="relative h-[260vh] bg-[#080808] text-[#F4F3EF]"
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        {/* Subtle cool cosmic rim aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 60% at 72% 48%, rgba(124, 181, 255, 0.14), transparent 72%), radial-gradient(ellipse 40% 42% at 24% 58%, rgba(57, 139, 255, 0.08), transparent 70%)",
          }}
        />

        {/* Fixed viewport particle layer: lives above Hero vignette & About bg so no seam ever cuts it */}
        {!reducedMotion && (
          <div
            ref={canvasWrapRef}
            className="pointer-events-none fixed inset-0 z-[3]"
            role="img"
            aria-label={PROFILE.portraitAlt}
          >
            <DynamicPortraitCanvas
              progress={progress}
              alignRight={isDesktop}
            />
          </div>
        )}

        {reducedMotion && (
          <div
            className="pointer-events-none absolute inset-0 z-[1]"
            role="img"
            aria-label={PROFILE.portraitAlt}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PROFILE.portraitSrc}
              alt={PROFILE.portraitAlt}
              className="absolute right-[4%] top-1/2 h-[74svh] w-auto -translate-y-1/2 object-contain opacity-90"
            />
          </div>
        )}

        {/* Soft bottom-only fade so leaving About into Selected Work stays smooth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-32"
          style={{
            background: "linear-gradient(180deg, rgba(8,8,8,0) 0%, #080808 100%)",
          }}
        />

        <Container className="relative z-10">
          <div className="grid grid-cols-1 items-center lg:grid-cols-12">
            {/* Luminous translucent frosted glass introduction card */}
            <div className="lg:col-span-6">
              <div
                ref={cardRef}
                className="relative rounded-2xl border border-[#e6f0ff]/16 bg-[#0c1018]/78 p-7 backdrop-blur-xl sm:p-9"
                style={{
                  opacity: reducedMotion ? 1 : 0,
                  boxShadow: "0 20px 56px rgba(0, 0, 0, 0.55)",
                }}
              >
                {/* Soft inner top-edge luminous glint */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
                />

                {/* Top metadata row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[12px] text-[#F4F3EF]/65">
                    01 / Introduction
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#F4F3EF]/16 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#F4F3EF]/90">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-emerald-400"
                    />
                    <span>Available for opportunities</span>
                  </span>
                </div>

                {/* Main name heading */}
                <h2
                  id="about-heading"
                  className="mt-7 text-[clamp(2.35rem,4.6vw,4.15rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[#F4F3EF]"
                >
                  Devansh Sharma<span className="text-[var(--accent-violet)]">.</span>
                </h2>

                <p className="mt-3 text-sm text-[#F4F3EF]/72 sm:text-[15px]">
                  Computer Science Engineer · AI &amp; Backend Developer
                </p>

                <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#F4F3EF]/82 sm:text-base">
                  Building intelligent systems and useful digital experiences
                </p>

                {/* Metadata divider row */}
                <div className="mt-8 grid grid-cols-1 gap-5 border-t border-[#F4F3EF]/14 pt-6 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F4F3EF]/70"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-[11px] text-[#F4F3EF]/55">
                        Based in
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#F4F3EF]/92">
                        Lucknow, India
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:border-l sm:border-[#F4F3EF]/14 sm:pl-5">
                    <Layers
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F4F3EF]/70"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-[11px] text-[#F4F3EF]/55">
                        Focus
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#F4F3EF]/92">
                        AI · Backend · Full-stack
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action pill button */}
                <div className="mt-8">
                  <a
                    href="#work"
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent-violet)]/55 bg-[var(--accent-violet-soft)] px-5 py-2.5 text-sm font-medium text-[var(--ink-dark)] transition-colors duration-150 hover:border-[var(--accent-violet-bright)] hover:bg-[var(--gd-05-plum)]/75 hover:text-white"
                  >
                    <span>Explore my work</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
