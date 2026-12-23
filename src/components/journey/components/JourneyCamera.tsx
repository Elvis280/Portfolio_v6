"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Shared curve offset helper so camera, stars, streaks, and vanishing-point beacon
 * carve smoothly through the same S-curve turns and twists.
 */
export function getTunnelCurve(progress: number) {
  const s = Math.max(0, Math.min(1, progress));
  const phase = s * Math.PI * 3.4;
  return {
    offsetX: Math.sin(phase) * 3.8,
    offsetY: Math.sin(phase * 0.65 + 0.8) * 1.9,
    bank: -Math.cos(phase) * 0.24,
    twist: Math.sin(s * Math.PI * 2.2) * 0.55 + s * 1.15,
  };
}

function updateHyperspaceCamera(
  camera: THREE.Camera,
  fovRef: RefObject<number>,
  speed: number,
  progress: number,
  elapsed: number,
  delta: number,
) {
  if (camera instanceof THREE.PerspectiveCamera) {
    const targetFov = 56 + speed * 16;
    fovRef.current += (targetFov - fovRef.current) * Math.min(1, delta * 3.5);
    if (Math.abs(camera.fov - fovRef.current) > 0.01) {
      camera.fov = fovRef.current;
      camera.updateProjectionMatrix();
    }
  }

  const curve = getTunnelCurve(progress);
  // Amplify banking slightly during fast warp corridors, calm it down while reading checkpoints
  const motionGain = 0.35 + speed * 0.85;

  const targetX = curve.offsetX * 0.28 * motionGain + Math.sin(elapsed * 0.28) * 0.2;
  const targetY = curve.offsetY * 0.26 * motionGain + Math.cos(elapsed * 0.22) * 0.14;
  const targetZRoll = curve.bank * motionGain + Math.sin(elapsed * 0.21) * 0.03 * speed;

  const lerp = Math.min(1, delta * 4.0);
  camera.position.x += (targetX - camera.position.x) * lerp;
  camera.position.y += (targetY - camera.position.y) * lerp;

  // Look smoothly ahead around the upcoming bend
  const lookAhead = getTunnelCurve(Math.min(1, progress + 0.08));
  camera.lookAt(
    lookAhead.offsetX * 0.85 * motionGain,
    lookAhead.offsetY * 0.65 * motionGain,
    -42,
  );
  camera.rotation.z = targetZRoll;
}

interface JourneyCameraProps {
  speedRef: RefObject<number>;
  progressRef?: RefObject<number>;
  pausedRef?: RefObject<boolean>;
}

/**
 * Smooth first-person hyperspace camera carving through S-curves, banking turns, and twists.
 */
export function JourneyCamera({
  speedRef,
  progressRef,
  pausedRef,
}: JourneyCameraProps) {
  const fovRef = useRef(58);

  useFrame((state, rawDelta) => {
    if (pausedRef?.current) return;
    updateHyperspaceCamera(
      state.camera,
      fovRef,
      speedRef.current,
      progressRef?.current ?? 0,
      state.clock.elapsedTime,
      Math.min(rawDelta, 0.05),
    );
  });

  return null;
}
