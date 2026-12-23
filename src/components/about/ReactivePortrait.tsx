"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";

const TOUCH_SIZE = 64;
const TOUCH_MAX_AGE = 60;

interface TouchPoint {
  x: number;
  y: number;
  age: number;
  force: number;
}

const VERTEX_SHADER = /* glsl */ `
precision highp float;

attribute vec3 aOffset;
attribute float aIndex;

varying vec2 vUv;
varying vec2 vPUv;

uniform float uTime;
uniform float uSize;
uniform float uDepth;
uniform vec2 uTextureSize;
uniform sampler2D uRayTexture;
uniform sampler2D uTexture;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(
    0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
    0.0
  );
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float random(float n) {
  return fract(sin(n) * 43758.5453123);
}

void main() {
  vUv = uv;

  vec2 puv = aOffset.xy / uTextureSize;
  vPUv = puv;

  vec4 text = texture2D(uTexture, puv);
  float colorIntensity = text.r * 0.27 + text.g * 0.52 + text.b * 0.31;

  vec3 displaced = aOffset;

  float rndz = random(aIndex) + snoise(vec2(aIndex * 0.1, uTime * 0.12));
  displaced.xy += vec2(random(aIndex) - 0.5, random(aOffset.x + aIndex) - 0.5) * 0.85;
  displaced.z += rndz * (random(aIndex) * 2.0 * (sin(aIndex) + 5.0) * uDepth);

  // Center the grid around the origin
  displaced.xy -= uTextureSize * 0.5;

  // Cursor ripple displacement from the trail texture
  float t = texture2D(uRayTexture, puv).r;
  displaced.x += t * 22.0 * rndz * cos(aIndex);
  displaced.y += t * 22.0 * rndz * sin(aIndex);
  displaced.z += t * 22.0 * rndz;

  float psize = (snoise(vec2(uTime, aIndex) * 0.45) + 2.0);
  psize *= max(colorIntensity, 0.2);
  psize *= max(uSize * 1.65, 0.35);

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  mvPosition.xyz += position * psize;
  gl_Position = projectionMatrix * mvPosition;
}
`;

const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying vec2 vPUv;

uniform float uSize;
uniform float uThreshold;
uniform vec3 uTint;
uniform sampler2D uTexture;

void main() {
  vec4 text = texture2D(uTexture, vPUv);
  float lum = text.r * 0.299 + text.g * 0.587 + text.b * 0.114;

  if (text.r + text.g + text.b <= uThreshold) discard;

  float border = 0.3;
  float radius = 0.5;
  float dist = radius - distance(vUv, vec2(0.5));
  float t = smoothstep(0.0, border, dist);

  vec3 col = mix(vec3(lum), text.rgb, 0.2) * uTint * max(uSize, 0.15);
  gl_FragColor = vec4(col, t * smoothstep(uThreshold * 0.3, 0.55, lum + 0.15));
}
`;

function easeOutSine(t: number, b: number, c: number, d: number) {
  return c * Math.sin((t / d) * (Math.PI / 2)) + b;
}

interface TouchSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  texture: THREE.CanvasTexture;
}

function createTouchSurface(): TouchSurface {
  const canvas = document.createElement("canvas");
  canvas.width = TOUCH_SIZE;
  canvas.height = TOUCH_SIZE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, TOUCH_SIZE, TOUCH_SIZE);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return { canvas, ctx, texture };
}

function updateTouchSurface(surface: TouchSurface | null, trail: TouchPoint[]) {
  if (!surface || !surface.ctx) return;
  const { ctx, texture } = surface;

  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, TOUCH_SIZE, TOUCH_SIZE);

  for (let i = trail.length - 1; i >= 0; i--) {
    const point = trail[i];
    point.age += 1;
    if (point.age > TOUCH_MAX_AGE) {
      trail.splice(i, 1);
      continue;
    }

    const posX = point.x * TOUCH_SIZE;
    const posY = (1 - point.y) * TOUCH_SIZE;
    let intensity: number;
    if (point.age < TOUCH_MAX_AGE * 0.3) {
      intensity = easeOutSine(point.age / (TOUCH_MAX_AGE * 0.3), 0, 1, 1);
    } else {
      intensity = easeOutSine(
        1 - (point.age - TOUCH_MAX_AGE * 0.3) / (TOUCH_MAX_AGE * 0.7),
        0,
        1,
        1,
      );
    }
    intensity *= point.force;

    const radius = TOUCH_SIZE * 0.16 * intensity;
    if (
      !Number.isFinite(posX) ||
      !Number.isFinite(posY) ||
      !Number.isFinite(radius) ||
      radius <= 0
    ) {
      continue;
    }

    const grd = ctx.createRadialGradient(posX, posY, radius * 0.25, posX, posY, radius);
    grd.addColorStop(0, "rgba(255, 255, 255, 0.26)");
    grd.addColorStop(1, "rgba(0, 0, 0, 0.0)");

    ctx.beginPath();
    ctx.fillStyle = grd;
    ctx.arc(posX, posY, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  texture.needsUpdate = true;
}

interface PortraitSceneProps {
  src: string;
  maxDimension: number;
  threshold: number;
  tint: string;
  isVisible: boolean;
}

function PortraitScene({
  src,
  maxDimension,
  threshold,
  tint,
  isVisible,
}: PortraitSceneProps) {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const inMotionRef = useRef(false);
  const hasEnteredRef = useRef(false);
  const trailRef = useRef<TouchPoint[]>([]);

  const [asset, setAsset] = useState<{
    texture: THREE.Texture;
    touch: TouchSurface;
    width: number;
    height: number;
  } | null>(null);

  const touchRef = useRef<TouchSurface | null>(null);
  const uniformsRef = useRef<Record<string, THREE.IUniform> | null>(null);

  // Load and downscale portrait into a crisp sampling texture (+ touch trail surface)
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    img.onload = () => {
      if (cancelled) return;
      const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * ratio));
      const height = Math.max(1, Math.round(img.height * ratio));

      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = width;
      sampleCanvas.height = height;
      const sCtx = sampleCanvas.getContext("2d");
      if (!sCtx) return;

      sCtx.drawImage(img, 0, 0, width, height);
      const texture = new THREE.CanvasTexture(sampleCanvas);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.flipY = true;
      texture.needsUpdate = true;

      const touch = createTouchSurface();
      touchRef.current = touch;

      setAsset((prev) => {
        prev?.texture.dispose();
        prev?.touch.texture.dispose();
        return { texture, touch, width, height };
      });
    };

    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, maxDimension]);

  useEffect(() => {
    return () => {
      touchRef.current = null;
      asset?.texture.dispose();
      asset?.touch.texture.dispose();
    };
  }, [asset]);

  // Build instanced plane geometry & shader material from sampled texture dimensions
  const { geometry, material, dots, uniforms } = useMemo(() => {
    if (!asset) {
      return { geometry: null, material: null, dots: 0, uniforms: null };
    }

    const { width, height, texture, touch } = asset;
    const count = width * height;
    const offsets = new Float32Array(count * 3);
    const indices = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      indices[i] = i;
      offsets[i * 3 + 0] = i % width;
      offsets[i * 3 + 1] = Math.floor(i / width);
      offsets[i * 3 + 2] = 0;
    }

    const geo = new THREE.PlaneGeometry(1, 1);
    geo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3, false));
    geo.setAttribute("aIndex", new THREE.InstancedBufferAttribute(indices, 1, false));

    const u = {
      uSize: { value: 0.0 },
      uDepth: { value: -28.0 },
      uTime: { value: 0.0 },
      uThreshold: { value: threshold },
      uTint: { value: new THREE.Color(tint) },
      uRayTexture: { value: touch.texture },
      uTexture: { value: texture },
      uTextureSize: { value: new THREE.Vector2(width, height) },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat, dots: count, uniforms: u };
  }, [asset, threshold, tint]);

  useEffect(() => {
    uniformsRef.current = uniforms;
    return () => {
      uniformsRef.current = null;
      geometry?.dispose();
      material?.dispose();
    };
  }, [geometry, material, uniforms]);

  // Populate identity instance matrices so the shader owns all positioning
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || dots === 0) return;

    const identity = new THREE.Matrix4();
    for (let i = 0; i < dots; i++) {
      mesh.setMatrixAt(i, identity);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [dots]);

  // Entrance scatter -> assemble animation when visible
  useEffect(() => {
    const u = uniformsRef.current;
    if (!u || !isVisible || hasEnteredRef.current) return;
    hasEnteredRef.current = true;

    const tl = gsap.timeline();
    tl.to(u.uDepth, {
      value: 0.75,
      duration: 1.3,
      ease: "circ.out",
    }).to(
      u.uSize,
      {
        value: 1.0,
        duration: 1.9,
        ease: "power4.out",
      },
      "-=1.0",
    );

    return () => {
      tl.kill();
    };
  }, [uniforms, isVisible]);

  // Click to disperse and reconstruct (inspired by JRoussos/a-reactive-particle-system)
  const triggerReconstruct = () => {
    const u = uniformsRef.current;
    if (!u || inMotionRef.current) return;
    inMotionRef.current = true;

    gsap
      .timeline({
        onComplete: () => {
          inMotionRef.current = false;
        },
      })
      .to(u.uDepth, { value: 18.0, duration: 0.85, ease: "power2.in" })
      .to(u.uSize, { value: 0.05, duration: 0.75, ease: "power2.in" }, "-=0.75")
      .set(u.uDepth, { value: -28.0 })
      .to(u.uDepth, { value: 0.75, duration: 1.15, ease: "circ.out" })
      .to(u.uSize, { value: 1.0, duration: 1.75, ease: "power4.out" }, "-=0.95");
  };

  // Frame loop: update noise time + radial-gradient cursor trail canvas
  useFrame(({ clock }) => {
    const u = uniformsRef.current;
    if (u) {
      u.uTime.value = clock.elapsedTime;
    }
    updateTouchSurface(touchRef.current, trailRef.current);
  });

  const handlePointerMove = (uv?: THREE.Vector2) => {
    if (!uv || !Number.isFinite(uv.x) || !Number.isFinite(uv.y)) return;
    const trail = trailRef.current;
    let force = 0;
    const last = trail[trail.length - 1];
    if (last) {
      const dx = last.x - uv.x;
      const dy = last.y - uv.y;
      force = Math.min((dx * dx + dy * dy) * 10000, 1);
    }
    trail.push({ x: uv.x, y: uv.y, age: 0, force });
  };

  if (!asset || !geometry || !material) return null;

  // Scale portrait cleanly to cover the container height while preserving aspect ratio
  const scale = Math.max(
    viewport.height / asset.height,
    (viewport.width * 0.92) / asset.width,
  );

  return (
    <group ref={groupRef} scale={[scale, scale, 1]}>
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, dots]}
        frustumCulled={false}
      />
      {/* Invisible raycast hit plane capturing cursor ripples & click-to-reconstruct */}
      <mesh
        onPointerMove={(e) => handlePointerMove(e.uv)}
        onClick={(e) => {
          e.stopPropagation();
          triggerReconstruct();
        }}
      >
        <planeGeometry args={[asset.width, asset.height]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export interface ReactivePortraitProps {
  src: string;
  alt: string;
  maxDimension?: number;
  threshold?: number;
  tint?: string;
}

/**
 * ReactivePortrait
 *
 * Reconstructs a portrait as an interactive WebGL particle field inspired by
 * JRoussos/a-reactive-particle-system using React Three Fiber, custom GLSL
 * simplex-noise displacement shaders, and a radial-gradient cursor trail.
 */
export function ReactivePortrait({
  src,
  alt,
  maxDimension = 185,
  threshold = 0.32,
  tint = "#dcebff",
}: ReactivePortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-pointer overflow-hidden"
      title="Move cursor to ripple particles · Click to reconstruct"
    >
      {reducedMotion ? (
        /* Static portrait fallback when user prefers reduced motion */
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-85"
        />
      ) : (
        <div
          className="relative z-10 h-full w-full"
          role="img"
          aria-label={alt}
        >
          <Canvas
            dpr={[1, 2]}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
            camera={{ fov: 50, near: 1, far: 1000, position: [0, 0, 200] }}
          >
            <PortraitScene
              src={src}
              maxDimension={maxDimension}
              threshold={threshold}
              tint={tint}
              isVisible={isVisible}
            />
          </Canvas>
        </div>
      )}
    </div>
  );
}
