"use client";

import dynamic from "next/dynamic";
import { PROFILE } from "@/data/profile";

const DynamicReactivePortrait = dynamic(
  () =>
    import("@/components/about/ReactivePortrait").then(
      (mod) => mod.ReactivePortrait,
    ),
  { ssr: false },
);

/**
 * SmokePortrait
 *
 * Reconstructs Devansh's monochrome portrait as an interactive WebGL particle
 * system inspired by JRoussos/a-reactive-particle-system (React Three Fiber,
 * custom GLSL simplex-noise displacement, radial-gradient cursor trail, and
 * click-to-reconstruct animation).
 */
export function SmokePortrait() {
  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Interactive reactive particle portrait */}
      <DynamicReactivePortrait
        src={PROFILE.portraitSrc}
        alt={PROFILE.portraitAlt}
        maxDimension={185}
        threshold={0.32}
        tint="#dcebff"
      />

      {/* Soft edge fade melting portrait seamlessly into obsidian space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            "linear-gradient(90deg, #080808 0%, rgba(8,8,8,0.42) 18%, rgba(8,8,8,0) 42%), linear-gradient(180deg, #080808 0%, rgba(8,8,8,0) 14%, rgba(8,8,8,0) 80%, #080808 100%)",
        }}
      />
    </div>
  );
}
