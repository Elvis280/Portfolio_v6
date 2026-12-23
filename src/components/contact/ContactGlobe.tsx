"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { GlobeScene } from "@/components/contact/components/GlobeScene";

interface ErrorBoundaryState {
  hasError: boolean;
}

class GlobeErrorBoundary extends Component<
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

function StaticGlobeFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div
        className="relative h-64 w-64 rounded-full sm:h-80 sm:w-80 lg:h-[420px] lg:w-[420px]"
        style={{
          background:
            "radial-gradient(circle at 38% 34%, rgba(0,163,255,0.22) 0%, rgba(8,123,255,0.12) 32%, rgba(11,17,27,0.92) 66%, rgba(5,7,11,0.98) 100%)",
          boxShadow: "inset 0 0 60px rgba(8,123,255,0.22)",
        }}
      />
    </div>
  );
}

interface ContactGlobeProps {
  progressRef: React.MutableRefObject<number>;
  simplified?: boolean;
  desktopOffsetX?: number;
  className?: string;
}

export function ContactGlobe({
  progressRef,
  simplified = false,
  desktopOffsetX = 1.85,
  className = "",
}: ContactGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (contextLost) {
    return (
      <div ref={containerRef} className={className}>
        <StaticGlobeFallback />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      <GlobeErrorBoundary fallback={<StaticGlobeFallback />}>
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, simplified ? 1.25 : 1.75]}
          camera={{ position: [0, 0, simplified ? 4.9 : 5.4], fov: 42 }}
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
          <GlobeScene
            progressRef={progressRef}
            simplified={simplified}
            desktopOffsetX={desktopOffsetX}
          />
        </Canvas>
      </GlobeErrorBoundary>
    </div>
  );
}

