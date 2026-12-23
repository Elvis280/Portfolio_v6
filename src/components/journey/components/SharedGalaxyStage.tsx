"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const DynamicHyperspaceScene = dynamic(
  () =>
    import("@/components/journey/components/HyperspaceScene").then(
      (mod) => mod.HyperspaceScene,
    ),
  { ssr: false },
);

interface SharedGalaxyController {
  speedRef: { current: number };
  progressRef: { current: number };
  directionRef: { current: number };
  /** Pre-mounts the WebGL2 scene right before convergence so there is zero frame hitch */
  prepare: () => void;
  setPortal: (state: {
    active: boolean;
    opacity: number;
    clipPath: string;
    transform: string;
  }) => void;
}

let activeEl: HTMLDivElement | null = null;
let mountListener: ((mounted: boolean) => void) | null = null;
let isMounted = false;

/**
 * Single shared controller for the one WebGL2 HyperspaceScene spanning
 * Projects Archive convergence AND the entire Journey sequence.
 * Lazy-mounts only when approaching #additional-work convergence so Hero,
 * Toolbox, and Featured Projects incur zero Galaxy GPU cost.
 */
export const sharedGalaxy: SharedGalaxyController = {
  speedRef: { current: 0.22 },
  progressRef: { current: 0 },
  directionRef: { current: 1 },
  prepare() {
    if (!isMounted) {
      isMounted = true;
      mountListener?.(true);
    }
  },
  setPortal({ active, opacity, clipPath, transform }) {
    if (active && !isMounted) {
      isMounted = true;
      mountListener?.(true);
    }
    if (!activeEl) return;
    if (!active || opacity <= 0.002) {
      activeEl.style.opacity = "0";
      activeEl.style.visibility = "hidden";
      activeEl.style.clipPath = "circle(0% at 50% 50%)";
      activeEl.style.transform = "scale(0.88)";
      return;
    }
    activeEl.style.visibility = "visible";
    activeEl.style.opacity = opacity.toFixed(3);
    activeEl.style.clipPath = clipPath;
    activeEl.style.transform = transform;
  },
};

export function SharedGalaxyStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const node = wrapRef.current;
    activeEl = node;
    mountListener = setMounted;
    return () => {
      if (activeEl === node) activeEl = null;
      if (mountListener === setMounted) mountListener = null;
      isMounted = false;
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] hidden bg-[#04060b] opacity-0 will-change-[clip-path,transform,opacity] lg:block"
      style={{
        visibility: "hidden",
        clipPath: "circle(0% at 50% 50%)",
        transform: "scale(0.88)",
      }}
    >
      {mounted && (
        <DynamicHyperspaceScene
          speedRef={sharedGalaxy.speedRef}
          progressRef={sharedGalaxy.progressRef}
          directionRef={sharedGalaxy.directionRef}
        />
      )}
    </div>
  );
}
