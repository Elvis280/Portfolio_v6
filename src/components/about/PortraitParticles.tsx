"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// Full-bleed 16:9 monochrome smoke portrait (zero baked-in card)
const CUTOUT_SRC = "/images/image.webp";
const PERSON_GRID_STEP = 2; // High density across the person (~1:2 pixels)
const FUME_KEEP_RATE = 0.18; // Sparse airy dispersion across surrounding fumes

const VERTEX_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uExit;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uMouseActive;

  attribute vec3 aTarget;
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  attribute float aAlpha;

  varying vec3 vColor;
  varying float vProgress;
  varying float vExit;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    float progress = smoothstep(0.0, 1.0, uProgress);

    // Subtle organic starlight drift while scattered in the Hero Galaxy
    vec3 drift = vec3(
      sin(uTime * 0.35 + aSeed * 19.3) * 0.14,
      cos(uTime * 0.28 + aSeed * 13.7) * 0.14,
      sin(uTime * 0.22 + aSeed * 7.1) * 0.1
    ) * (1.0 - progress);

    // Gentle floating drift ONLY on sparse ambient fumes (person stays rock-solid & sharp)
    float isFume = 1.0 - smoothstep(0.55, 0.9, aAlpha);
    vec3 fumeDrift = vec3(
      sin(uTime * 0.38 + aSeed * 31.7) * 0.06,
      cos(uTime * 0.31 + aSeed * 21.3) * 0.05,
      0.0
    ) * isFume * progress;

    vec3 finalPosition = mix(aScatter + drift, aTarget + fumeDrift, progress);

    // Subtle localized mouse repulsion while particles are dispersed/in-flight;
    // disables smoothly once fully formed and re-enables when particles disperse again
    float interactWeight =
      uMouseActive *
      smoothstep(0.25, 0.65, progress) *
      (1.0 - smoothstep(0.92, 0.99, progress));
    if (interactWeight > 0.001) {
      vec2 toParticle = finalPosition.xy - uMouse;
      float dist = length(toParticle);
      float radius = 0.95;
      if (dist < radius && dist > 0.0001) {
        float falloff = 1.0 - dist / radius;
        float push = falloff * falloff * 0.19 * interactWeight;
        finalPosition.xy += normalize(toParticle) * push;
        finalPosition.z += push * 0.65;
      }
    }

    // Subtle whole-portrait cursor parallax once formed (keeps every particle locked & crisp)
    float parallaxWeight = uMouseActive * smoothstep(0.65, 1.0, progress) * (1.0 - smoothstep(0.0, 0.35, uExit));
    if (parallaxWeight > 0.001) {
      finalPosition.x += uMouse.x * 0.024 * parallaxWeight;
      finalPosition.y += uMouse.y * 0.024 * parallaxWeight;
    }

    // Slow, organic, non-uniform break-apart: warped wave boundary + staggered per-particle peel
    // (no straight vertical seam — particles drift mostly left & right, clearing the center)
    float exitEase = smoothstep(0.0, 1.0, uExit);
    if (exitEase > 0.001) {
      float waveOffset =
        sin(aTarget.y * 1.45 + fract(aSeed * 5.3) * 6.2831) * 1.25 +
        (fract(aSeed * 13.7) - 0.5) * 2.4;
      float warpedX = aTarget.x + waveOffset;
      float side = warpedX >= 0.0 ? 1.0 : -1.0;

      // Wide staggered delay so particles peel off in organic clouds instead of all at once
      float radialBias = clamp(abs(warpedX) * 0.06, 0.0, 0.25);
      float delay = clamp(radialBias + fract(aSeed * 3.7) * 0.48, 0.0, 0.58);
      float speed = 0.65 + fract(aSeed * 19.3) * 0.65;
      float localExit = clamp((exitEase - delay) / max(1.0 - delay, 0.2), 0.0, 1.0);
      float travel = localExit * localExit * (3.0 - 2.0 * localExit) * speed;

      // Swirling outward flow biased left/right
      float curlY = sin(aTarget.x * 0.9 + exitEase * 3.2 + aSeed * 11.7) * 0.9;
      float spreadX = side * (4.8 + fract(aSeed * 11.3) * 6.4);
      float spreadY = (fract(aSeed * 17.9) - 0.5) * 3.6 + curlY + aTarget.y * 0.22;
      float spreadZ = (fract(aSeed * 23.1) - 0.35) * 3.8;

      finalPosition.x += spreadX * travel;
      finalPosition.y += spreadY * travel;
      finalPosition.z += spreadZ * travel;
    }

    vColor = aColor;
    vProgress = progress;
    vExit = exitEase;
    vSeed = aSeed;
    vAlpha = aAlpha;

    vec4 mvPosition = modelViewMatrix * vec4(finalPosition, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Shrink exiting particles down into tiny delicate ambient dust along the edges
    float starScale = mix(0.55, 1.0, smoothstep(0.05, 0.72, progress));
    float exitShrink = mix(1.0, 0.36, smoothstep(0.35, 1.0, uExit));
    gl_PointSize = aSize * starScale * exitShrink * uPixelRatio * (5.0 / max(-mvPosition.z, 0.1));
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vProgress;
  varying float vExit;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float distanceFromCenter = length(uv);

    if (distanceFromCenter > 0.5) discard;

    // In Hero (progress near 0), keep only a very sparse subset visible as delicate stars
    // (leaves the About section at 100% full particle density)
    float starMask = step(0.992, vSeed);
    float visibility = mix(starMask * 0.45, vAlpha, smoothstep(0.03, 0.4, vProgress));

    // Fade main mass away as it parts, keeping ~2.5% as tiny ambient background details
    float ambientMask = step(0.975, vSeed);
    float exitFade = mix(1.0, ambientMask * 0.34, smoothstep(0.3, 0.98, vExit));
    visibility *= exitFade;

    if (visibility <= 0.005) discard;

    // Morph smoothly from cool blue-white starlight to exact natural portrait colors
    vec3 starTint = mix(vec3(0.92, 0.95, 1.0), vec3(0.45, 0.70, 1.0), fract(vSeed * 7.31));
    vec3 finalColor = mix(starTint, vColor, smoothstep(0.18, 0.72, vProgress));

    // Soft Gaussian-like falloff so dots blend smoothly into photographic tones (zero grid gaps)
    float edgeStart = mix(0.04, 0.16, smoothstep(0.45, 0.9, vAlpha));
    float alpha = (1.0 - smoothstep(edgeStart, 0.5, distanceFromCenter)) * visibility;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function syncFrameUniforms(
  points: THREE.Points | null,
  progress: number,
  exitProgress: number,
  elapsed: number,
  mouseX: number,
  mouseY: number,
  mouseActive: number,
) {
  const mat = points?.material as THREE.ShaderMaterial | undefined;
  if (!mat) return;
  mat.uniforms.uProgress.value = progress;
  mat.uniforms.uExit.value = exitProgress;
  mat.uniforms.uTime.value = elapsed;
  mat.uniforms.uMouse.value.set(mouseX, mouseY);
  mat.uniforms.uMouseActive.value = mouseActive;
}

// Smooth soft elliptical weight ∈ [0, 1] identifying the person (head, torso, outstretched hand)
function personWeightAt(nx: number, ny: number): number {
  const ellipse = (cx: number, cy: number, rx: number, ry: number, inner = 0.68) => {
    const dx = (nx - cx) / rx;
    const dy = (ny - cy) / ry;
    const d = Math.hypot(dx, dy);
    if (d <= inner) return 1;
    if (d >= 1.18) return 0;
    const t = (d - inner) / (1.18 - inner);
    return 1 - t * t * (3 - 2 * t);
  };

  const head = ellipse(0.665, 0.27, 0.14, 0.27, 0.62);
  const torso = ellipse(0.68, 0.76, 0.27, 0.34, 0.62);
  const arm = ellipse(0.48, 0.74, 0.19, 0.22, 0.58);
  const hand = ellipse(0.26, 0.76, 0.2, 0.21, 0.6);

  return Math.max(head, torso, arm, hand);
}

interface PortraitParticlesProps {
  progress: RefObject<number>;
  exitProgress?: RefObject<number>;
  src?: string;
  alignRight?: boolean;
}

export default function PortraitParticles({
  progress,
  exitProgress,
  src = CUTOUT_SRC,
  alignRight = false,
}: PortraitParticlesProps) {
  const { gl, viewport } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const progressRef = useRef(progress);
  const exitProgressRef = useRef(exitProgress);

  // Smoothed cursor state in Three.js world space (no React re-renders)
  const targetMouseRef = useRef({ x: 0, y: 0, active: 0 });
  const currentMouseRef = useRef({ x: 0, y: 0, active: 0 });

  useEffect(() => {
    progressRef.current = progress;
    exitProgressRef.current = exitProgress;
  }, [progress, exitProgress]);

  // Listen passively on window so mouse interaction never blocks clicks/scrolling
  useEffect(() => {
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    if (isCoarse) return;

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetMouseRef.current.x = nx * viewport.width * 0.5;
      targetMouseRef.current.y = ny * viewport.height * 0.5;
      targetMouseRef.current.active = 1;
    };

    const onLeave = () => {
      targetMouseRef.current.active = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [viewport.width, viewport.height]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uProgress: { value: 0 },
        uExit: { value: 0 },
        uPixelRatio: { value: 1 },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uMouseActive: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
  }, []);

  useEffect(() => {
    const mat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (mat) {
      mat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2.0);
    }
  }, [gl]);

  // High-density uniform grid on the person, sparsely dispersed ambient particles on the fumes
  useEffect(() => {
    let cancelled = false;
    let builtGeometry: THREE.BufferGeometry | null = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    img.onload = () => {
      if (cancelled || !pointsRef.current) return;

      const w = img.width;
      const h = img.height;

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;

      const context = canvas.getContext("2d");
      if (!context) return;

      context.drawImage(img, 0, 0);
      const pixels = context.getImageData(0, 0, w, h).data;

      const sampledIndices: number[] = [];
      const sampledWeights: number[] = [];

      const isMobile = window.innerWidth < 768;
      const step = isMobile ? 4 : PERSON_GRID_STEP;
      const fumeKeep = isMobile ? 0.1 : FUME_KEEP_RATE;
      for (let y = 0; y < h; y += step) {
        const ny = y / h;
        for (let x = 0; x < w; x += step) {
          const idx = (y * w + x) * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];
          const lum = r * 0.299 + g * 0.587 + b * 0.114;

          // Skip near-black cosmic space
          if (lum <= 18 && b <= 34) continue;

          const nx = x / w;
          const pWeight = personWeightAt(nx, ny);

          // Dense across the person (100% kept), sparsely dispersed across outer fumes
          const keepProb = fumeKeep + (1 - fumeKeep) * pWeight;
          if (keepProb < 0.99 && Math.random() > keepProb) continue;

          sampledIndices.push(idx);
          sampledWeights.push(pWeight);
        }
      }

      const count = sampledIndices.length;
      if (count === 0) return;

      const positions = new Float32Array(count * 3);
      const targets = new Float32Array(count * 3);
      const scatters = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const sizes = new Float32Array(count);
      const seeds = new Float32Array(count);
      const alphas = new Float32Array(count);

      // Full-bleed object-cover object-center framing matching 16:9 image.png
      const imgAspect = w / h;
      const viewAspect = viewport.width / viewport.height;
      let imageWidth: number;
      let imageHeight: number;
      if (viewAspect > imgAspect) {
        imageWidth = viewport.width;
        imageHeight = viewport.width / imgAspect;
      } else {
        imageHeight = viewport.height;
        imageWidth = viewport.height * imgAspect;
      }

      // Full-cell organic jitter completely breaks up straight grid rows & columns
      const cellW = (step / w) * imageWidth;
      const cellH = (step / h) * imageHeight;

      for (let i = 0; i < count; i++) {
        const pixel = sampledIndices[i];
        const pWeight = sampledWeights[i];
        const x = (pixel / 4) % w;
        const y = Math.floor(pixel / 4 / w);
        const index = i * 3;

        // Random offset across the full cell eliminates any visible grid/screen-door pattern
        const jitterScale = 1.05 + (1 - pWeight) * 2.2;
        const targetX =
          (x / w - 0.5) * imageWidth + (Math.random() - 0.5) * cellW * jitterScale;
        const targetY =
          (0.5 - y / h) * imageHeight + (Math.random() - 0.5) * cellH * jitterScale;

        targets[index] = targetX;
        targets[index + 1] = targetY;
        targets[index + 2] = pWeight * 0.06;

        scatters[index] = (Math.random() - 0.5) * viewport.width * 1.25;
        scatters[index + 1] = (Math.random() - 0.5) * viewport.height * 1.25;
        scatters[index + 2] = (Math.random() - 0.5) * 6;

        positions[index] = scatters[index];
        positions[index + 1] = scatters[index + 1];
        positions[index + 2] = scatters[index + 2];

        // Exact natural pixel colors
        colors[index] = pixels[pixel] / 255;
        colors[index + 1] = pixels[pixel + 1] / 255;
        colors[index + 2] = pixels[pixel + 2] / 255;

        // Soft overlapping dots on person eliminate black gaps for smooth photographic fidelity
        const personSize = 2.15 + Math.random() * 0.65;
        const fumeSize = 1.8 + Math.random() * 0.9;
        sizes[i] = fumeSize + (personSize - fumeSize) * pWeight;

        // Full opacity on person, airy translucent opacity on fumes
        alphas[i] = 0.28 + 0.72 * pWeight;
        seeds[i] = Math.random();
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("aTarget", new THREE.BufferAttribute(targets, 3));
      geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatters, 3));
      geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
      geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

      builtGeometry = geometry;
      pointsRef.current.geometry.dispose();
      pointsRef.current.geometry = geometry;
    };

    img.src = src;

    return () => {
      cancelled = true;
      builtGeometry?.dispose();
    };
  }, [src, alignRight, viewport.width, viewport.height]);

  useFrame(({ clock }) => {
    const cur = currentMouseRef.current;
    const tgt = targetMouseRef.current;
    cur.x += (tgt.x - cur.x) * 0.08;
    cur.y += (tgt.y - cur.y) * 0.08;
    cur.active += (tgt.active - cur.active) * 0.07;

    syncFrameUniforms(
      pointsRef.current,
      progressRef.current.current,
      exitProgressRef.current?.current ?? 0,
      clock.elapsedTime,
      cur.x,
      cur.y,
      cur.active,
    );
  });

  return (
    <points ref={pointsRef} material={material} frustumCulled={false}>
      <bufferGeometry />
    </points>
  );
}
