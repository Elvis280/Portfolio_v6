"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const STREAK_DEPTH = 135;
const STREAK_RADIUS_MIN = 2.0;
const STREAK_RADIUS_MAX = 26;

interface StreakData {
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  baseLen: Float32Array;
  speedMul: Float32Array;
}

function advanceStreaks(
  lines: THREE.LineSegments | null,
  data: StreakData | null,
  speed: number,
  progress: number,
  elapsed: number,
  delta: number,
) {
  if (!lines || !data) return;
  const posAttr = lines.geometry.getAttribute("position") as
    | THREE.BufferAttribute
    | undefined;
  if (!posAttr) return;

  const arr = posAttr.array as Float32Array;
  const stretch = 0.25 + speed * 4.8;
  const count = data.x.length;

  const phase = progress * Math.PI * 3.4;
  const curveX = Math.sin(phase) * 16.0;
  const curveY = Math.sin(phase * 0.65 + 0.8) * 8.0;
  const twistTotal = Math.sin(progress * Math.PI * 2.2) * 0.9 + elapsed * 0.08 * speed;

  const projectPoint = (rx: number, ry: number, rz: number) => {
    const depthNorm = Math.max(0, Math.min(1, -rz / STREAK_DEPTH));
    const bend = depthNorm * depthNorm;
    const angle = twistTotal * depthNorm;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return {
      x: rx * c - ry * s + curveX * bend,
      y: rx * s + ry * c + curveY * bend,
    };
  };

  for (let i = 0; i < count; i++) {
    let z = data.z[i] + delta * (14 + speed * 88) * data.speedMul[i];
    if (z > 8) {
      z -= STREAK_DEPTH;
    }
    data.z[i] = z;

    const len = data.baseLen[i] * stretch;
    const headIdx = i * 6;
    const x = data.x[i];
    const y = data.y[i];

    const tail = projectPoint(x, y, z - len);
    const head = projectPoint(x, y, z);

    // Tail (farther along -Z, bent along curve)
    arr[headIdx] = tail.x;
    arr[headIdx + 1] = tail.y;
    arr[headIdx + 2] = z - len;

    // Head (closer to camera, bent along curve)
    arr[headIdx + 3] = head.x;
    arr[headIdx + 4] = head.y;
    arr[headIdx + 5] = z;
  }
  posAttr.needsUpdate = true;

  const mat = lines.material as THREE.LineBasicMaterial | undefined;
  if (mat) {
    mat.opacity = 0.16 + speed * 0.56;
  }
}

interface WarpStreaksProps {
  speedRef: RefObject<number>;
  progressRef?: RefObject<number>;
  count?: number;
  pausedRef?: RefObject<boolean>;
}

/**
 * Directional hyperspace streaks built with LineSegments that curve and twist along the tunnel.
 */
export function WarpStreaks({
  speedRef,
  progressRef,
  count = 420,
  pausedRef,
}: WarpStreaksProps) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const dataRef = useRef<StreakData | null>(null);

  const material = useMemo(() => {
    return new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useEffect(() => {
    const lines = linesRef.current;
    if (!lines) return;

    const xArr = new Float32Array(count);
    const yArr = new Float32Array(count);
    const zArr = new Float32Array(count);
    const baseLen = new Float32Array(count);
    const speedMul = new Float32Array(count);

    const positions = new Float32Array(count * 6);
    const colors = new Float32Array(count * 6);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius =
        STREAK_RADIUS_MIN +
        Math.pow(Math.random(), 0.78) * (STREAK_RADIUS_MAX - STREAK_RADIUS_MIN);

      xArr[i] = Math.cos(angle) * radius;
      yArr[i] = Math.sin(angle) * radius;
      zArr[i] = -Math.random() * STREAK_DEPTH + 4;
      baseLen[i] = 0.65 + Math.random() * 2.2;
      speedMul[i] = 0.75 + Math.random() * 0.6;

      // Tail fades to deep dark navy, head glows silver-white / electric blue
      const isBlue = Math.random() < 0.38;
      const hr = isBlue ? 0.56 : 0.92;
      const hg = isBlue ? 0.78 : 0.95;
      const hb = 1.0;

      const cIdx = i * 6;
      colors[cIdx] = 0.04;
      colors[cIdx + 1] = 0.08;
      colors[cIdx + 2] = 0.18;

      colors[cIdx + 3] = hr;
      colors[cIdx + 4] = hg;
      colors[cIdx + 5] = hb;
    }

    dataRef.current = { x: xArr, y: yArr, z: zArr, baseLen, speedMul };

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    lines.geometry.dispose();
    lines.geometry = geometry;

    return () => {
      dataRef.current = null;
      geometry.dispose();
    };
  }, [count]);

  useFrame(({ clock }, rawDelta) => {
    if (pausedRef?.current) return;
    const delta = Math.min(rawDelta, 0.05);
    advanceStreaks(
      linesRef.current,
      dataRef.current,
      speedRef.current,
      progressRef?.current ?? 0,
      clock.elapsedTime,
      delta,
    );
  });

  return (
    <lineSegments ref={linesRef} material={material} frustumCulled={false}>
      <bufferGeometry />
    </lineSegments>
  );
}
