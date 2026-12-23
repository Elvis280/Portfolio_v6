"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers, MapPin } from "lucide-react";
import { GalaxyLoader } from "@/components/hero/GalaxyLoader";
import { HeroLogoReveal } from "@/components/hero/HeroLogoReveal";
import { Container } from "@/components/shared/Container";
import { PROFILE } from "@/data/profile";
import { gsap, useGSAP } from "@/lib/gsap";

const DynamicPortraitCanvas = dynamic(
  () => import("@/components/about/PortraitCanvas"),
  { ssr: false },
);

/**
 * HeroAboutStage
 *
 * Shared continuous scroll stage uniting Hero (#home) and About (#about) over
 * a single sticky cosmic backdrop (hero-bg.webp + GalaxyLoader + GPU
 * PortraitParticles). Eliminates any horizontal seam between the two sections.
 */
export function HeroAboutStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const bgImageRef = useRef<HTMLImageElement>(null);
  const darkScrimRef = useRef<HTMLDivElement>(null);
  const galaxyWrapRef = useRef<HTMLDivElement>(null);
  const portraitGlowRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const progress = useRef(0);
  const exitProgress = useRef(0);

  const [isDesktop, setIsDesktop] = useState(true);
  const reducedMotion = false;

  const handleRevealStart = useCallback(() => {
    introTlRef.current?.play();
  }, []);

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
      const hero = heroRef.current;
      const about = aboutRef.current;
      const bgImage = bgImageRef.current;
      const darkScrim = darkScrimRef.current;
      const galaxyWrap = galaxyWrapRef.current;
      const portraitGlow = portraitGlowRef.current;
      const card = cardRef.current;
      if (!stage || !hero || !about || !card) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
        },
        (context) => {
          const { desktop } = context.conditions ?? {};

          // Hero entrance reveal synced with HeroLogoReveal curtain lift
          const lines = gsap.utils.toArray<HTMLElement>(
            hero.querySelectorAll("[data-hero='line']"),
          );
          const headingGroup = hero.querySelector("[data-hero='heading-group']");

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

          // Subtle Hero name lift & fade on scroll
          if (headingGroup) {
            gsap.to(headingGroup, {
              y: desktop ? -56 : -28,
              opacity: 0,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "85% top",
                scrub: 0.55,
              },
            });
          }

          // Softly dim nebula bg image as we transition from Hero to About so the portrait stands out
          if (bgImage) {
            gsap.to(bgImage, {
              opacity: 0.22,
              scale: 1.05,
              ease: "none",
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "45% top",
                scrub: 0.7,
              },
            });
          }

          if (darkScrim) {
            gsap.to(darkScrim, {
              opacity: 0.52,
              ease: "none",
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "45% top",
                scrub: 0.7,
              },
            });
          }

          // Fade out Galaxy starfield cleanly as we leave Hero so the portrait owns the stage on arrival
          if (galaxyWrap) {
            gsap.to(galaxyWrap, {
              opacity: 0.08,
              ease: "none",
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "17% top",
                scrub: 0.28,
              },
            });
          }

          // Finish portrait particle convergence early — crisp & snappy before arriving at About
          progress.current = 0;
          gsap.to(progress, {
            current: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: "17% top",
              scrub: 0.28,
            },
          });

          if (portraitGlow) {
            gsap.fromTo(
              portraitGlow,
              { opacity: 0 },
              {
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: stage,
                  start: "8% top",
                  end: "19% top",
                  scrub: 0.28,
                },
              },
            );
          }

          // Pop the frosted-glass About card in straight from the center after all particles settle,
          // then gracefully fade it away as the portrait parts open into Selected Work
          gsap.fromTo(
            card,
            { autoAlpha: 0, scale: 0.78, transformOrigin: "center center" },
            {
              autoAlpha: 1,
              scale: 1,
              ease: "back.out(1.45)",
              scrollTrigger: {
                trigger: stage,
                start: "17.5% top",
                end: "23.5% top",
                scrub: 0.25,
              },
            },
          );

          // Slowly break portrait particles apart outward toward left & right edges
          exitProgress.current = 0;
          gsap.to(exitProgress, {
            current: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "46% top",
              end: "98% top",
              scrub: 0.9,
            },
          });

          gsap.fromTo(
            card,
            { autoAlpha: 1, scale: 1 },
            {
              autoAlpha: 0,
              scale: 0.92,
              ease: "power2.in",
              immediateRender: false,
              scrollTrigger: {
                trigger: stage,
                start: "54% top",
                end: "70% top",
                scrub: 0.35,
              },
            },
          );

          // Desktop-only snap so users never stop mid-transition between Hero, About, and Selected Work
          if (desktop) {
            gsap.timeline({
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "bottom top",
                snap: {
                  snapTo: [0, 0.26, 0.44, 1.0],
                  duration: { min: 0.25, max: 0.55 },
                  delay: 0.1,
                  ease: "power2.inOut",
                },
              },
            });
          }
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: stageRef },
  );

  return (
    <>
      <HeroLogoReveal onRevealStart={handleRevealStart} />

      <div
        ref={stageRef}
        className="relative bg-[#080808] text-[#F4F3EF]"
      >
        {/* Single continuous sticky backdrop shared by BOTH Hero and About — ZERO seam */}
        <div
          className="sticky top-0 z-0 h-svh w-full overflow-hidden"
        >
          {/* Hero nebula background image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={bgImageRef}
            src="/images/hero-bg.webp"
            alt=""
            className="h-full w-full object-cover object-center opacity-85 will-change-[opacity,transform]"
          />

          {/* Soft dimming veil that deepens smoothly as About enters */}
          <div
            ref={darkScrimRef}
            className="absolute inset-0 bg-[#080808] opacity-15 will-change-[opacity]"
          />

          {/* Cosmic rim aura */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 52% 60% at 72% 48%, rgba(124, 181, 255, 0.14), transparent 72%), radial-gradient(ellipse 40% 42% at 24% 58%, rgba(57, 139, 255, 0.08), transparent 70%)",
            }}
          />

          {/* Subtle monochrome film grain */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundRepeat: "repeat",
            }}
          />

          {/* Continuous WebGL2 Galaxy starfield — fades smoothly as About enters */}
          <div
            ref={galaxyWrapRef}
            className="pointer-events-none absolute inset-0 will-change-[opacity]"
          >
            <GalaxyLoader />
          </div>

          {/* Cosmic backlight halo matching test.png behind the portrait & palm */}
          <div
            ref={portraitGlowRef}
            className="pointer-events-none absolute inset-0 z-[1] opacity-0 will-change-[opacity]"
            style={{
              background:
                "radial-gradient(ellipse 36% 48% at 68% 36%, rgba(186, 218, 255, 0.24), rgba(57, 139, 255, 0.1) 48%, transparent 74%), radial-gradient(ellipse 46% 30% at 38% 78%, rgba(124, 181, 255, 0.22), rgba(57, 139, 255, 0.08) 52%, transparent 76%)",
            }}
          />

          {/* GPU uniform-grid cutout particles (zero background pixels, subtle mouse interaction) */}
          {!reducedMotion && (
            <div className="pointer-events-none absolute inset-0 z-[2]">
              <DynamicPortraitCanvas
                progress={progress}
                exitProgress={exitProgress}
                alignRight={isDesktop}
              />
            </div>
          )}

          {/* Static image fallback ONLY when prefers-reduced-motion is enabled */}
          {reducedMotion && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src="/images/image.webp"
              alt={PROFILE.portraitAlt}
              className="pointer-events-none absolute inset-0 z-[3] h-full w-full object-cover object-center opacity-90"
            />
          )}

          {/* Fixed-coordinate About card — locked in its final spot, pops in from center once particles settle */}
          <div className="pointer-events-none absolute inset-0 z-[12] flex items-center">
            <Container className="relative">
              <div className="grid grid-cols-1 items-center lg:grid-cols-12">
                <div className="lg:col-span-6 lg:-mt-28 xl:col-span-5">
                  <div
                    ref={cardRef}
                    className="pointer-events-auto relative rounded-2xl border border-[#b9d9ff]/65 bg-[#070d18]/68 p-7 backdrop-blur-xl sm:p-8"
                    style={{
                      opacity: reducedMotion ? 1 : 0,
                      boxShadow:
                        "0 0 0 1px rgba(135, 194, 255, 0.24), 0 0 28px rgba(57, 139, 255, 0.34), 0 18px 54px -10px rgba(96, 165, 250, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.42)",
                    }}
                  >
                    {/* Intense luminous top-left rim glint */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-px left-6 right-16 h-[2px] bg-gradient-to-r from-white via-[#a5d0ff] to-transparent"
                    />
                    {/* Intense palm-facing bottom-center electric blue bloom */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-px left-1/2 h-[2px] w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#e0f2ff] to-transparent shadow-[0_0_24px_6px_rgba(96,165,250,0.85)]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-10 left-1/2 h-16 w-[82%] -translate-x-1/2 rounded-full opacity-80 blur-2xl"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, rgba(165, 212, 255, 0.72) 0%, rgba(57, 139, 255, 0.28) 50%, transparent 78%)",
                      }}
                    />

                    {/* Top metadata row */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F4F3EF]/72 sm:text-[11px]">
                        01 / INTRODUCTION
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#F4F3EF]/28 bg-white/[0.05] px-3.5 py-1 text-xs font-medium text-[#F4F3EF]/92">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)]"
                        />
                        <span>Available for Opportunities</span>
                      </span>
                    </div>

                    {/* Two-line bold heading matching test.png */}
                    <h2
                      id="about-heading"
                      className="mt-6 text-[clamp(2.55rem,4.5vw,3.85rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#F4F3EF]"
                    >
                      Devansh
                      <br />
                      Sharma<span className="text-[#398BFF]">.</span>
                    </h2>

                    <p className="mt-3 text-sm text-[#F4F3EF]/78 sm:text-[15px]">
                      Computer Science Engineer · AI &amp; Backend Developer
                    </p>

                    {/* Quoted positioning with electric-blue vertical accent bar */}
                    <blockquote className="mt-5 border-l-[3px] border-[#398BFF] pl-4 text-[15px] italic leading-relaxed text-[#F4F3EF]/90">
                      &ldquo;Building intelligent systems and useful digital experiences.&rdquo;
                    </blockquote>

                    {/* Metadata divider row */}
                    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#F4F3EF]/16 pt-5 sm:grid-cols-2">
                      <div className="flex items-start gap-2.5">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#b8d8ff]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4F3EF]/55">
                            BASED IN
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-[#F4F3EF]/95">
                            Lucknow, India
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 sm:border-l sm:border-[#F4F3EF]/16 sm:pl-4">
                        <Layers
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#b8d8ff]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4F3EF]/55">
                            FOCUS
                          </p>
                          <p className="mt-0.5 text-sm font-medium text-[#F4F3EF]/95">
                            AI · Backend · Full-stack
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Full-width action bar matching test.png */}
                    <div className="mt-6">
                      <a
                        href="#work"
                        className="group flex w-full items-center justify-between rounded-xl border border-[#398BFF]/70 bg-[#0d1c34]/65 px-5 py-3 text-sm font-medium text-[#eef5ff] shadow-[0_0_20px_rgba(57,139,255,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-200 hover:border-[#8bc2ff] hover:bg-[#16315e]/75 hover:shadow-[0_0_28px_rgba(57,139,255,0.42)]"
                      >
                        <span>Explore My Work</span>
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Container>
          </div>
        </div>

        {/* Scrolling foreground sections pulled up right over the sticky backdrop */}
        <div className="relative z-10 -mt-[100svh]">
          {/* 01 — HERO */}
          <section
            ref={heroRef}
            id="home"
            data-theme="dark"
            aria-labelledby="hero-heading"
            className="relative flex min-h-svh flex-col justify-center"
          >
            <Container className="py-16 text-center">
              <div data-hero="heading-group" className="will-change-transform">
                <h1
                  id="hero-heading"
                  className="whitespace-nowrap text-[clamp(2.15rem,9.2vw,8.75rem)] font-light leading-[0.95] tracking-[-0.045em] text-[#F4F3EF]"
                  style={{
                    fontFamily: "var(--font-outfit), var(--font-sans), sans-serif",
                  }}
                >
                  <span className="inline-block overflow-hidden pb-[0.04em]">
                    <span
                      data-hero="line"
                      className="inline-flex items-baseline gap-[0.42em] sm:gap-[0.65em]"
                    >
                      <span>DEVANSH</span>
                      <span>SHARMA</span>
                    </span>
                  </span>
                </h1>
              </div>
            </Container>
          </section>

          {/* 02 — ABOUT semantic scroll anchor & stage height */}
          <section
            ref={aboutRef}
            id="about"
            data-theme="dark"
            aria-labelledby="about-heading"
            className="pointer-events-none relative h-[220vh]"
          />
        </div>

        {/* Soft bottom fade melting the stage smoothly into Selected Work (#080808) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-40"
          style={{
            background: "linear-gradient(180deg, rgba(8,8,8,0) 0%, #080808 100%)",
          }}
        />
      </div>
    </>
  );
}
