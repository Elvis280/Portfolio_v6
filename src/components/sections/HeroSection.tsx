"use client";

import { useCallback, useRef } from "react";
import { GalaxyLoader } from "@/components/hero/GalaxyLoader";
import { HeroLogoReveal } from "@/components/hero/HeroLogoReveal";
import { Container } from "@/components/shared/Container";
import { gsap, useGSAP } from "@/lib/gsap";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);

  const handleRevealStart = useCallback(() => {
    introTlRef.current?.play();
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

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

          const lines = gsap.utils.toArray<HTMLElement>(
            section.querySelectorAll("[data-hero='line']"),
          );
          const headingGroup = section.querySelector("[data-hero='heading-group']");

          const intro = gsap.timeline({
            paused: true,
            defaults: { ease: "power4.out" },
          });
          introTlRef.current = intro;

          if (lines.length > 0) {
            intro.from(lines, {
              yPercent: 105,
              duration: 0.95,
              stagger: 0.12,
              clearProps: "transform",
            });
          }

          if (headingGroup) {
            gsap.to(headingGroup, {
              y: isDesktop ? -52 : -28,
              opacity: 0.14,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom top",
                scrub: 0.55,
              },
            });
          }
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <>
      <HeroLogoReveal onRevealStart={handleRevealStart} />
      <section
        ref={sectionRef}
        id="home"
        data-theme="dark"
        aria-labelledby="hero-heading"
        className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-[#080808] text-[#F4F3EF]"
      >
        {/* Hero background image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-bg.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center opacity-85"
        />

        {/* Subtle monochrome film grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.035]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
          }}
        />

        {/* Interactive WebGL2 Galaxy starfield */}
        <GalaxyLoader />

        {/* Seamless obsidian vignette melting hero-bg and Galaxy bottom edge into #080808 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              "linear-gradient(180deg, rgba(8,8,8,0.35) 0%, rgba(8,8,8,0.08) 42%, rgba(8,8,8,0.48) 72%, rgba(8,8,8,0.88) 88%, #080808 100%)",
          }}
        />

        {/* Centered editorial name */}
        <Container className="relative z-10 py-16 text-center">
          <div data-hero="heading-group" className="will-change-transform">
            <h1
              id="hero-heading"
              className="whitespace-nowrap text-[clamp(2.15rem,9.2vw,8.75rem)] font-light leading-[0.95] tracking-[-0.045em] text-[#F4F3EF]"
              style={{ fontFamily: "var(--font-outfit), var(--font-sans), sans-serif" }}
            >
              <span className="inline-block overflow-hidden pb-[0.04em]">
                <span data-hero="line" className="inline-flex items-baseline gap-[0.42em] sm:gap-[0.65em]">
                  <span>DEVANSH</span>
                  <span>SHARMA</span>
                </span>
              </span>
            </h1>
          </div>
        </Container>
      </section>
    </>
  );
}
