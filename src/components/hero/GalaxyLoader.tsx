"use client";

import dynamic from "next/dynamic";
import type { CSSProperties, ComponentType } from "react";

interface GalaxyProps {
  starColors?: string[];
  hueShift?: number;
  saturation?: number;
  density?: number;
  glowIntensity?: number;
  starSize?: number;
  flareIntensity?: number;
  twinkleIntensity?: number;
  starSpeed?: number;
  speed?: number;
  rotationSpeed?: number;
  layers?: number;
  direction?: "forward" | "backward";
  mouseInteraction?: boolean;
  mouseRepulsion?: boolean;
  repulsionStrength?: number;
  autoCenterRepulsion?: number;
  clickWarp?: boolean;
  intro?: boolean;
  focal?: [number, number];
  rotation?: [number, number];
  transparent?: boolean;
  backgroundColor?: string;
  lightMode?: boolean;
  opacity?: number;
  disableAnimation?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
}

const DynamicGalaxy = dynamic(
  () => import("@/components/hero/Galaxy"),
  {
    ssr: false,
    loading: () => null,
  },
) as ComponentType<GalaxyProps>;

export function GalaxyLoader() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    >
      <DynamicGalaxy
        starColors={["#f4f7ff", "#dbeafe", "#93c5fd", "#60a5fa"]}
        density={1}
        glowIntensity={0.32}
        flareIntensity={1}
        starSpeed={0.45}
        rotationSpeed={0.06}
        twinkleIntensity={0.35}
        mouseInteraction
        mouseRepulsion
        repulsionStrength={1.6}
        clickWarp
        intro={false}
        transparent
      />
    </div>
  );
}
