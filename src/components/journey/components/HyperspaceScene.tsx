"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useRef,
  type ComponentType,
  type CSSProperties,
  type RefObject,
} from "react";

export interface GalaxyDriveState {
  speed: number;
  warp: number;
  focalX: number;
  focalY: number;
  angle: number;
  whiteout?: number;
}

interface GalaxyHyperspaceProps {
  starColors?: string[];
  density?: number;
  glowIntensity?: number;
  starSize?: number;
  flareIntensity?: number;
  twinkleIntensity?: number;
  starSpeed?: number;
  speed?: number;
  rotationSpeed?: number;
  layers?: number;
  mouseInteraction?: boolean;
  mouseRepulsion?: boolean;
  repulsionStrength?: number;
  clickWarp?: boolean;
  intro?: boolean;
  transparent?: boolean;
  dpr?: number;
  driveRef?: RefObject<GalaxyDriveState>;
  className?: string;
  style?: CSSProperties;
}

const DynamicGalaxy = dynamic(() => import("@/components/hero/Galaxy"), {
  ssr: false,
  loading: () => null,
}) as ComponentType<GalaxyHyperspaceProps>;

interface HyperspaceSceneProps {
  speedRef: RefObject<number>;
  progressRef?: RefObject<number>;
  directionRef?: RefObject<number>;
  simplified?: boolean;
}

/**
 * Journey hyperspace powered by the Hero's Galaxy WebGL2 component.
 * Scroll progress drives warp-streak intensity, signed flight speed (forward/reverse),
 * curved focal steering, and subtle barrel-roll twists — zero React re-renders per frame.
 */
export function HyperspaceScene({
  speedRef,
  progressRef,
  directionRef,
  simplified = false,
}: HyperspaceSceneProps) {
  const driveRef = useRef<GalaxyDriveState>({
    speed: 0.25,
    warp: 0,
    focalX: 0.5,
    focalY: 0.5,
    angle: 0,
    whiteout: 0,
  });
  const topVignetteRef = useRef<HTMLDivElement>(null);
  const bottomVignetteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      const speed = speedRef.current;
      const p = progressRef?.current ?? 0;

      // Smooth S-curve turns & gentle barrel-roll twists steered through the vanishing point
      const phase = p * Math.PI * 3.4;
      const turnGain = 0.35 + speed * 0.65;

      const cur = driveRef.current;
      const dir = directionRef?.current ?? 1;

      // Departure -> Warp surge (0.715 -> 0.875): accelerate stars sharply into blue-white light trails
      const sIn = Math.max(0, Math.min(1, (p - 0.715) / 0.06));
      const sOut = Math.max(0, Math.min(1, (p - 0.81) / 0.065));
      const warpSurge = simplified
        ? 0
        : sIn * sIn * (3 - 2 * sIn) * (1 - sOut * sOut * (3 - 2 * sOut));

      const targetSpeed = (0.2 + speed * 2.6 + warpSurge * 2.8) * dir;
      const targetWarp = simplified
        ? 0
        : Math.max(0, (speed - 0.14) * 1.45) + warpSurge * 2.1;
      // Pull focal slightly toward exact dead-center during the warp jump toward Earth
      const centerLock = 1 - warpSurge * 0.92;
      const targetFocalX = 0.5 + Math.sin(phase) * 0.16 * turnGain * centerLock;
      const targetFocalY =
        0.5 + Math.sin(phase * 0.65 + 0.8) * 0.11 * turnGain * centerLock;
      const targetAngle =
        (Math.sin(p * Math.PI * 2.2) * 0.42 + p * 0.85) * centerLock;

      cur.speed += (targetSpeed - cur.speed) * 0.16;
      cur.warp += (targetWarp - cur.warp) * 0.14;
      cur.focalX += (targetFocalX - cur.focalX) * 0.1;
      cur.focalY += (targetFocalY - cur.focalY) * 0.1;
      cur.angle += (targetAngle - cur.angle) * 0.1;
      // Keep Galaxy shader in crisp luminous trail mode (disperse handled smoothly by backdrop fade)
      cur.whiteout = 0;

      const vigFade = Math.max(0, Math.min(1, (p - 0.82) / 0.075));
      const vigOpacity = (1 - vigFade).toFixed(3);
      if (topVignetteRef.current) topVignetteRef.current.style.opacity = vigOpacity;
      if (bottomVignetteRef.current) bottomVignetteRef.current.style.opacity = vigOpacity;

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speedRef, progressRef, directionRef, simplified]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-full w-full overflow-hidden bg-[#04060b]"
    >
          {/* Subtle midnight navy / cosmic violet atmospheric vanishing point glow */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 48% 42% at 50% 50% in oklch, oklch(0.42 0.16 292 / 0.18) 0%, oklch(0.2 0.055 268 / 0.22) 38%, oklch(0.11 0.015 268 / 0.88) 72%, #04060b 100%)",
        }}
      />

      {/* Hero's Galaxy WebGL2 starfield driven into hyperspace */}
      <div className="relative z-[1] h-full w-full">
        <DynamicGalaxy
          starColors={["#f3effa", "#d8cff2", "#a78bfa", "#8b5cf6"]}
          density={simplified ? 0.7 : 1.0}
          glowIntensity={simplified ? 0.28 : 0.34}
          starSize={1.05}
          flareIntensity={simplified ? 0.7 : 1.0}
          starSpeed={0.85}
          speed={1.2}
          rotationSpeed={0.08}
          twinkleIntensity={0.35}
          layers={simplified ? 3 : 4}
          mouseInteraction={false}
          mouseRepulsion={false}
          clickWarp={false}
          intro={false}
          transparent
          dpr={simplified ? 1.0 : 1.25}
          driveRef={driveRef}
        />
      </div>

      {/* Soft top & bottom obsidian vignette melting cleanly into adjacent sections */}
      <div
        ref={topVignetteRef}
        className="absolute inset-x-0 top-0 z-[2] h-28"
        style={{
          background: "linear-gradient(180deg, #080808 0%, rgba(8,8,8,0) 100%)",
        }}
      />
      <div
        ref={bottomVignetteRef}
        className="absolute inset-x-0 bottom-0 z-[2] h-28"
        style={{
          background: "linear-gradient(0deg, #080808 0%, rgba(8,8,8,0) 100%)",
        }}
      />
    </div>
  );
}
