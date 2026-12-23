"use client";

import { Suspense, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { Earth } from "@/components/contact/earth/Earth";
import { EarthClouds } from "@/components/contact/earth/EarthClouds";
import { EarthMarker } from "@/components/contact/earth/EarthMarker";
import {
  EARTH_DEFAULT_CONFIG,
  INDIA_INITIAL_ROTATION_Y,
} from "@/components/contact/earth/geo";

interface EarthSceneProps {
  simplified?: boolean;
  reducedMotion?: boolean;
  /** Optional normalized Journey scroll progress [0..1] for real 3D camera approach. */
  scrollProgressRef?: React.MutableRefObject<number>;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function updateApproachCamera(
  camera: THREE.Camera,
  rigGroup: THREE.Group | null,
  smoothedProgressRef: React.MutableRefObject<number>,
  targetProgress: number,
  delta: number,
  simplified: boolean,
): number {
  if (simplified || !rigGroup) return 0;

  // Frame-rate-independent exponential damping eliminates discrete mouse-wheel clunkiness
  // identically in both forward and reverse scroll directions.
  const dt = Math.min(delta, 0.05);
  const lerpAlpha = 1 - Math.exp(-dt * 5.2);
  smoothedProgressRef.current +=
    (targetProgress - smoothedProgressRef.current) * lerpAlpha;

  const p = smoothedProgressRef.current;
  // 0.82 -> 0.95: smooth cubic ease-in-out between full distant sphere (z=15.5) and horizon (z=5.95)
  const raw = smoothstep(0.82, 0.95, p);
  const ease = easeInOutCubic(raw);

  const farZ = EARTH_DEFAULT_CONFIG.farCameraDistance;
  const nearZ = EARTH_DEFAULT_CONFIG.cameraDistance;
  camera.position.z = farZ + (nearZ - farZ) * ease;
  camera.position.y = 0;
  camera.position.x = 0;
  camera.lookAt(0, 0, 0);

  rigGroup.position.y = EARTH_DEFAULT_CONFIG.desktopOffsetY * ease;
  rigGroup.position.x = EARTH_DEFAULT_CONFIG.desktopOffsetX * ease;

  // Return normalized approach weight [0..1] for the dynamic spin-speed deceleration
  return raw;
}

export function EarthScene({
  simplified = false,
  reducedMotion = false,
  scrollProgressRef,
}: EarthSceneProps) {
  const rigGroupRef = useRef<THREE.Group>(null);
  const planetGroupRef = useRef<THREE.Group>(null);
  const smoothedProgressRef = useRef(0);
  const cruiseOffsetRef = useRef(0);
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    let approachWeight = 1;

    if (scrollProgressRef) {
      approachWeight = updateApproachCamera(
        camera,
        rigGroupRef.current,
        smoothedProgressRef,
        scrollProgressRef.current,
        dt,
        simplified,
      );
    }

    if (!planetGroupRef.current) return;

    if (simplified || !scrollProgressRef) {
      if (!reducedMotion) {
        planetGroupRef.current.rotation.y +=
          dt * EARTH_DEFAULT_CONFIG.rotationSpeed;
      }
      return;
    }

    // Deterministic approach spin: sweeps briskly around during zoom, decelerating smoothly
    // so INDIA always lands squarely in front (slightly left for longer screen time) on arrival.
    const settleEase = easeInOutCubic(approachWeight);
    const transitionAngle = (1 - settleEase) * -Math.PI * 1.45;
    const targetIndiaY = INDIA_INITIAL_ROTATION_Y - 0.14;

    if (!reducedMotion && approachWeight > 0.92) {
      // Gentle live cruise only after India has arrived squarely in front
      cruiseOffsetRef.current += dt * EARTH_DEFAULT_CONFIG.rotationSpeed;
    } else if (approachWeight < 0.7) {
      // Reset cruise offset when scrolling back up so re-entering Contact always starts on India
      cruiseOffsetRef.current = 0;
    }

    planetGroupRef.current.rotation.y =
      targetIndiaY + transitionAngle + cruiseOffsetRef.current;
  });

  // When scroll-driven, mount dead-center [0, 0, 0] so the Earth NEVER pops from an offset position
  const posX = simplified || scrollProgressRef ? 0 : EARTH_DEFAULT_CONFIG.desktopOffsetX;
  const posY = simplified || scrollProgressRef ? 0 : EARTH_DEFAULT_CONFIG.desktopOffsetY;
  const radius = simplified
    ? EARTH_DEFAULT_CONFIG.radius * 0.94
    : EARTH_DEFAULT_CONFIG.radius;

  return (
    <>
      {/* Restrained cinematic lighting: electric blue key + subtle peach rim */}
      <ambientLight intensity={0.28} color="#9bc2ff" />
      <directionalLight
        position={[-5, 3, 4]}
        intensity={1.15}
        color="#d8ebff"
      />
      <directionalLight
        position={[4, -1.5, -3]}
        intensity={0.35}
        color="#e6b398"
      />

      <group ref={rigGroupRef} position={[posX, posY, 0]}>
        {/* Start India on the left side so it glides smoothly across the full front view */}
        <group
          ref={planetGroupRef}
          rotation={[-0.08, INDIA_INITIAL_ROTATION_Y - 0.52, 0]}
        >
          <Suspense fallback={null}>
            <Earth radius={radius} simplified={simplified} />
            <EarthClouds
              radius={radius}
              simplified={simplified}
              reducedMotion={reducedMotion}
            />
          </Suspense>
          <EarthMarker radius={radius} reducedMotion={reducedMotion} />
        </group>
      </group>
    </>
  );
}
