"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const TUNNEL_DEPTH = 140;
const TUNNEL_RADIUS_MIN = 1.6;
const TUNNEL_RADIUS_MAX = 32;

const STAR_VERTEX_SHADER = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uCurveX;
  uniform float uCurveY;
  uniform float uTwist;
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    vColor = aColor;

    // Bend stars smoothly along a curved twisting tunnel based on depth
    vec3 p = position;
    float depthNorm = clamp(-p.z / ${TUNNEL_DEPTH.toFixed(1)}, 0.0, 1.0);
    float bend = depthNorm * depthNorm;

    float angle = uTwist * depthNorm;
    float c = cos(angle);
    float s = sin(angle);
    vec2 twisted = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    p.x = twisted.x + uCurveX * bend;
    p.y = twisted.y + uCurveY * bend;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    float dist = max(-mvPosition.z, 0.5);

    // Soft fade in from far vanishing point & fade out smoothly before clipping camera
    float farFade = smoothstep(${TUNNEL_DEPTH.toFixed(1)}, 38.0, dist);
    float nearFade = smoothstep(0.6, 5.5, dist);
    vDepthAlpha = farFade * nearFade;

    gl_PointSize = aSize * uPixelRatio * (52.0 / dist);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vDepthAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = 1.0 - smoothstep(0.0, 0.5, d);
    float glow = pow(core, 2.2);
    gl_FragColor = vec4(vColor, glow * vDepthAlpha);
  }
`;

function advanceStars(
  points: THREE.Points | null,
  speed: number,
  progress: number,
  elapsed: number,
  delta: number,
) {
  if (!points) return;
  const posAttr = points.geometry.getAttribute("position") as
    | THREE.BufferAttribute
    | undefined;
  if (!posAttr) return;

  const arr = posAttr.array as Float32Array;
  const travel = delta * (10 + speed * 52);

  for (let i = 0; i < arr.length; i += 3) {
    arr[i + 2] += travel;
    if (arr[i + 2] > 6) {
      arr[i + 2] -= TUNNEL_DEPTH;
    }
  }
  posAttr.needsUpdate = true;

  const mat = points.material as THREE.ShaderMaterial | undefined;
  if (mat) {
    const phase = progress * Math.PI * 3.4;
    mat.uniforms.uCurveX.value = Math.sin(phase) * 16.0;
    mat.uniforms.uCurveY.value = Math.sin(phase * 0.65 + 0.8) * 8.0;
    mat.uniforms.uTwist.value = Math.sin(progress * Math.PI * 2.2) * 0.9 + elapsed * 0.08 * speed;
  }
}

interface StarFieldProps {
  speedRef: RefObject<number>;
  progressRef?: RefObject<number>;
  count?: number;
  pausedRef?: RefObject<boolean>;
}

/**
 * 3D cylindrical starfield wrapping seamlessly around a twisting, curving vanishing point.
 */
export function StarField({
  speedRef,
  progressRef,
  count = 1600,
  pausedRef,
}: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: 1 },
        uCurveX: { value: 0 },
        uCurveY: { value: 0 },
        uTwist: { value: 0 },
      },
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useEffect(() => {
    const mat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (mat && typeof window !== "undefined") {
      mat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 1.75);
    }
  }, []);

  useEffect(() => {
    const points = pointsRef.current;
    if (!points) return;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius =
        TUNNEL_RADIUS_MIN +
        Math.pow(Math.random(), 0.72) * (TUNNEL_RADIUS_MAX - TUNNEL_RADIUS_MIN);
      const z = -Math.random() * TUNNEL_DEPTH + 4;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = z;

      // Silver-white majority with subtle electric-blue accents
      const pick = Math.random();
      if (pick < 0.24) {
        colors[i * 3] = 0.58;
        colors[i * 3 + 1] = 0.78;
        colors[i * 3 + 2] = 1.0;
      } else if (pick < 0.42) {
        colors[i * 3] = 0.34;
        colors[i * 3 + 1] = 0.58;
        colors[i * 3 + 2] = 0.98;
      } else {
        const lum = 0.8 + Math.random() * 0.2;
        colors[i * 3] = lum * 0.94;
        colors[i * 3 + 1] = lum * 0.96;
        colors[i * 3 + 2] = lum;
      }

      sizes[i] = 0.85 + Math.pow(Math.random(), 2.2) * 2.4;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    points.geometry.dispose();
    points.geometry = geometry;

    return () => {
      geometry.dispose();
    };
  }, [count]);

  useFrame(({ clock }, rawDelta) => {
    if (pausedRef?.current) return;
    const delta = Math.min(rawDelta, 0.05);
    advanceStars(
      pointsRef.current,
      speedRef.current,
      progressRef?.current ?? 0,
      clock.elapsedTime,
      delta,
    );
  });

  return (
    <points ref={pointsRef} material={material} frustumCulled={false}>
      <bufferGeometry />
    </points>
  );
}
