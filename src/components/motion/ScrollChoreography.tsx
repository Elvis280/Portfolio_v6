"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

interface ScrollChoreographyProps {
  children: ReactNode;
}

/**
 * ScrollChoreography
 *
 * Centralized, non-blocking vertical storytelling layer built on native scroll
 * and GSAP ScrollTrigger. Uses `gsap.matchMedia()` so motion respects both
 * viewport size and `prefers-reduced-motion: reduce`.
 *
 * All elements render visible by default in SSR/HTML; `gsap.from` tweens only
 * apply after hydration when motion is allowed, guaranteeing content remains
 * accessible if script initialization fails.
 */
export function ScrollChoreography({ children }: ScrollChoreographyProps) {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isMobile: "(max-width: 1023px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          // ── 01. Hero exit choreography (scrubbed, restrained) ───────────────
          const hero = root.querySelector<HTMLElement>("#home");
          if (hero) {
            const heroParticles = hero.querySelector<HTMLElement>(
              '[data-choreo="hero-particles"]',
            );
            const heroCopy = hero.querySelector<HTMLElement>(
              '[data-choreo="hero-copy"]',
            );

            if (heroParticles) {
              gsap.to(heroParticles, {
                yPercent: isDesktop ? -7 : -4,
                opacity: 0.25,
                ease: "none",
                scrollTrigger: {
                  trigger: hero,
                  start: "top top",
                  end: "bottom top",
                  scrub: 0.6,
                },
              });
            }

            if (heroCopy) {
              gsap.to(heroCopy, {
                y: isDesktop ? -42 : -22,
                opacity: 0.3,
                ease: "none",
                scrollTrigger: {
                  trigger: hero,
                  start: "top top",
                  end: "bottom top",
                  scrub: 0.5,
                },
              });
            }
          }

          // ── 02. Editorial section headings & continuity dividers ─────────────
          const sections = gsap.utils.toArray<HTMLElement>(
            root.querySelectorAll("section[id]:not(#home)"),
          );

          sections.forEach((section) => {
            const heading = section.querySelector<HTMLElement>(
              '[data-choreo="heading"]',
            );
            if (heading) {
              gsap.from(heading, {
                y: isDesktop ? 32 : 20,
                opacity: 0,
                duration: 0.85,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: heading,
                  start: "top 86%",
                  once: true,
                },
              });
            }

            // About visual plate clip-path reveal
            const plate = section.querySelector<HTMLElement>(
              '[data-choreo="about-plate"]',
            );
            if (plate) {
              gsap.from(plate, {
                clipPath: "inset(8% 0% 0% 0%)",
                opacity: 0,
                y: isDesktop ? 24 : 14,
                duration: 0.95,
                ease: "power3.out",
                clearProps: "clipPath,transform,opacity",
                scrollTrigger: {
                  trigger: plate,
                  start: "top 84%",
                  once: true,
                },
              });
            }

            // About editorial statement
            const lead = section.querySelector<HTMLElement>(
              '[data-choreo="lead"]',
            );
            if (lead) {
              gsap.from(lead, {
                y: isDesktop ? 26 : 16,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: lead,
                  start: "top 86%",
                  once: true,
                },
              });
            }

            // Staggered editorial items (About, Work, Toolbox, Journey, Contact)
            const items = gsap.utils.toArray<HTMLElement>(
              section.querySelectorAll('[data-choreo="reveal-item"]'),
            );
            if (items.length > 0) {
              gsap.from(items, {
                y: isDesktop ? 24 : 16,
                opacity: 0,
                duration: 0.72,
                stagger: isDesktop ? 0.08 : 0.05,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: items[0],
                  start: "top 88%",
                  once: true,
                },
              });
            }

            // Subtle section-boundary transition tint lift
            const divider = section.querySelector<HTMLElement>(
              '[data-choreo="divider"]',
            );
            if (divider) {
              gsap.from(divider, {
                scaleX: 0.25,
                transformOrigin: "left center",
                opacity: 0.35,
                duration: 0.9,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                  trigger: divider,
                  start: "top 92%",
                  once: true,
                },
              });
            }
          });

          // Ensure ScrollTrigger positions are synced after font/layout settle
          ScrollTrigger.refresh();
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef },
  );

  return (
    <main ref={scopeRef} id="main-content" className="flex flex-1 flex-col">
      {children}
    </main>
  );
}
