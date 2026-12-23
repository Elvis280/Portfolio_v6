"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  INDIA_CENTER_COORDS,
  buildEarthPointData,
  getRotationYForLon,
  type EarthPointData,
  type GeoCollection,
} from "@/components/contact/data/globeGeo";
import { EarthSurface } from "@/components/contact/components/EarthSurface";
import { IndiaHighlight } from "@/components/contact/components/IndiaHighlight";

interface GlobeSceneProps {
  /** Normalized transition progress ∈ [0..1] driven by ScrollTrigger on desktop. */
  progressRef: React.MutableRefObject<number>;
  /** Simplified mobile layout: always centered, visible, gently swaying around India. */
  simplified?: boolean;
  /** Desktop horizontal offset target once settled in Phase 04. */
  desktopOffsetX?: number;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
}

const INDIA_TARGET_ROT_Y = getRotationYForLon(INDIA_CENTER_COORDS[0]);

function updateGlobeRig(
  rigGroup: THREE.Group | null,
  spinGroup: THREE.Group | null,
  opacityRef: React.MutableRefObject<number>,
  indiaHighlightRef: React.MutableRefObject<number>,
  p: number,
  elapsed: number,
  simplified: boolean,
  desktopOffsetX: number,
) {
  if (!rigGroup || !spinGroup) return;

  if (simplified) {
    opacityRef.current = 1;
    indiaHighlightRef.current = 1;
    rigGroup.position.set(0, 0, 0);
    rigGroup.scale.setScalar(0.95);
    spinGroup.rotation.x = 0.28;
    spinGroup.rotation.y = INDIA_TARGET_ROT_Y + Math.sin(elapsed * 0.22) * 0.34;
    return;
  }

  // Phase 02 (0.06 -> 0.38): Materialize from center
  const materialize = smoothstep(0.06, 0.38, p);
  // Phase 03 (0.34 -> 0.60): Orient toward India & illuminate outline/particles/beacon
  const focusIndia = smoothstep(0.34, 0.58, p);
  const indiaGlow = smoothstep(0.32, 0.54, p);
  // Phase 04 (0.58 -> 0.90): Slide smoothly to the right, slight scale tuck
  const slideRight = smoothstep(0.58, 0.9, p);

  opacityRef.current = 0.1 + materialize * 0.9;
  indiaHighlightRef.current = indiaGlow;

  const scale = (0.36 + materialize * 0.64) * (1 - slideRight * 0.08);
  rigGroup.position.set(slideRight * desktopOffsetX, 0, 0);
  rigGroup.scale.setScalar(Math.max(0.001, scale));

  // Subtle axial tilt so India sits prominently above equator
  spinGroup.rotation.x = 0.14 + focusIndia * 0.16;

  // Continuous smooth spin into Phase 03, then gentle live drift keeping India framed
  const earlySpin =
    INDIA_TARGET_ROT_Y - 1.5 + elapsed * 0.12 + materialize * 0.95;
  const indiaDrift = INDIA_TARGET_ROT_Y + Math.sin(elapsed * 0.18) * 0.26;
  spinGroup.rotation.y = THREE.MathUtils.lerp(earlySpin, indiaDrift, focusIndia);
}

export function GlobeScene({
  progressRef,
  simplified = false,
  desktopOffsetX = 1.85,
}: GlobeSceneProps) {
  const rigGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const opacityRef = useRef(simplified ? 1 : 0.1);
  const indiaHighlightRef = useRef(simplified ? 1 : 0);

  const [pointData, setPointData] = useState<EarthPointData | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/data/countries.geo.json")
      .then((res) => {
        if (!res.ok) throw new Error(`GeoJSON HTTP ${res.status}`);
        return res.json() as Promise<GeoCollection>;
      })
      .then((data) => {
        if (!active) return;
        const built = buildEarthPointData(data, simplified ? 10000 : 19000);
        setPointData(built);
      })
      .catch(() => {
        // Silent graceful degradation: occlusion core, atmosphere & orbits still render
      });

    return () => {
      active = false;
    };
  }, [simplified]);

  useFrame((state) => {
    updateGlobeRig(
      rigGroupRef.current,
      spinGroupRef.current,
      opacityRef,
      indiaHighlightRef,
      progressRef.current,
      state.clock.getElapsedTime(),
      simplified,
      desktopOffsetX,
    );
  });

  return (
    <group ref={rigGroupRef}>
      <group ref={spinGroupRef}>
        <EarthSurface
          pointData={pointData}
          opacityRef={opacityRef}
          indiaHighlightRef={indiaHighlightRef}
          simplified={simplified}
        />
        {pointData && pointData.indiaRings.length > 0 && (
          <IndiaHighlight
            indiaRings={pointData.indiaRings}
            highlightRef={indiaHighlightRef}
            opacityRef={opacityRef}
          />
        )}
      </group>
    </group>
  );
}
