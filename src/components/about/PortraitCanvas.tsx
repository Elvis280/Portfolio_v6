"use client";

import { Suspense, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import PortraitParticles from "@/components/about/PortraitParticles";

interface PortraitCanvasProps {
  progress: RefObject<number>;
  exitProgress?: RefObject<number>;
  alignRight?: boolean;
}

export default function PortraitCanvas({
  progress,
  exitProgress,
  alignRight = false,
}: PortraitCanvasProps) {
  return (
    <div className="pointer-events-none absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <Suspense fallback={null}>
          <PortraitParticles
            progress={progress}
            exitProgress={exitProgress}
            alignRight={alignRight}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
