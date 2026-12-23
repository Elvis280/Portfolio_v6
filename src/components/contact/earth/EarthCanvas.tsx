"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { EarthScene } from "@/components/contact/earth/EarthScene";
import { EARTH_DEFAULT_CONFIG } from "@/components/contact/earth/geo";

interface ErrorBoundaryState {
  hasError: boolean;
}

class EarthErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticEarthFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div
        className="h-[min(560px,80vw)] w-[min(560px,80vw)] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 30%, rgba(16,62,130,0.68) 0%, rgba(8,22,48,0.92) 48%, rgba(4,6,11,1) 78%)",
          boxShadow:
            "inset -20px -24px 60px rgba(0,0,0,0.8), 0 0 65px rgba(8,123,255,0.28)",
        }}
      />
    </div>
  );
}

interface EarthCanvasProps {
  simplified?: boolean;
  className?: string;
  scrollProgressRef?: React.MutableRefObject<number>;
}

export function EarthCanvas({
  simplified = false,
  className = "",
  scrollProgressRef,
}: EarthCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (contextLost) {
    return (
      <div ref={containerRef} className={className}>
        <StaticEarthFallback />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      <EarthErrorBoundary fallback={<StaticEarthFallback />}>
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, simplified ? 1.25 : 1.75]}
          camera={{
            position: [
              0,
              0,
              simplified
                ? EARTH_DEFAULT_CONFIG.cameraDistance * 1.15
                : scrollProgressRef
                  ? EARTH_DEFAULT_CONFIG.farCameraDistance
                  : EARTH_DEFAULT_CONFIG.cameraDistance,
            ],
            fov: 42,
            near: 0.1,
            far: 100,
          }}
          gl={{
            antialias: !simplified,
            alpha: true,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            canvas.addEventListener("webglcontextlost", onLost, false);
          }}
        >
          <EarthScene
            simplified={simplified}
            reducedMotion={reducedMotion}
            scrollProgressRef={scrollProgressRef}
          />
        </Canvas>
      </EarthErrorBoundary>
    </div>
  );
}
