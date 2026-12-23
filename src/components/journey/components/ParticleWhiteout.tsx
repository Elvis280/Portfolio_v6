"use client";

import { useEffect, useRef } from "react";

interface SettlingParticle {
  /** Final resting position (normalized 0..1) */
  tx: number;
  ty: number;
  /** Starting streak position slightly further toward center */
  sx: number;
  sy: number;
  /** Non-uniform progress threshold [0..1] when particle arrives and sticks */
  appearAt: number;
  /** Base dot radius in px when first arriving */
  baseR: number;
  /** Expanded radius in px as particles fuse into the white background */
  fullR: number;
  /** Slight warm-white vs pure-white tint */
  warm: boolean;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createParticles(count: number): SettlingParticle[] {
  const list: SettlingParticle[] = [];
  for (let i = 0; i < count; i++) {
    const r1 = seededRand(i * 3.17 + 1);
    const r2 = seededRand(i * 7.31 + 2);
    const r3 = seededRand(i * 11.13 + 3);
    const r4 = seededRand(i * 17.89 + 4);
    const r5 = seededRand(i * 23.41 + 5);

    const tx = r1;
    const ty = r2;
    const dx = tx - 0.5;
    const dy = ty - 0.5;
    const dist = Math.hypot(dx, dy) / 0.7071; // 0 at center .. 1 at corners

    // Non-uniform arrival: generally center-out, heavily perturbed so patches stick unevenly
    const noise = (r3 - 0.5) * 0.42;
    const appearAt = Math.max(0.0, Math.min(0.84, dist * 0.62 + 0.14 + noise));

    // Slight inward start so particles fly out from the tunnel then stick at (tx, ty)
    const pullBack = 0.22 + r4 * 0.2;
    const sx = tx - dx * pullBack;
    const sy = ty - dy * pullBack;

    list.push({
      tx,
      ty,
      sx,
      sy,
      appearAt,
      baseR: 1.8 + r4 * 3.2,
      fullR: 28 + r5 * 46,
      warm: r5 > 0.45,
    });
  }
  return list;
}

const PARTICLES = createParticles(420);

interface ParticleWhiteoutProps {
  /** Normalized Journey scroll progress ∈ [0..1] */
  progressRef: React.MutableRefObject<number>;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
}

/**
 * Exit transition canvas where moving star particles slow down, stay stuck on screen,
 * and progressively swell/coalesce into a seamless #F4F3EF white background.
 * Completely scroll-reversible.
 */
export function ParticleWhiteout({ progressRef }: ParticleWhiteoutProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastExpand = -1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastExpand = -1;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      rafId = requestAnimationFrame(draw);

      const p = progressRef.current;
      // Active window: particles begin sticking at 0.82 and finish sealing to solid white at 0.99
      const expand = smoothstep(0.82, 0.99, p);
      if (Math.abs(expand - lastExpand) < 0.0005) return;
      lastExpand = expand;

      ctx.clearRect(0, 0, width, height);
      if (expand <= 0.001) return;

      const scaleDim = Math.max(width, height) / 1100;

      for (let i = 0; i < PARTICLES.length; i++) {
        const pt = PARTICLES[i];
        if (expand < pt.appearAt) continue;

        // 0 -> 1 lifecycle after this particle starts arriving
        const localT = clamp01((expand - pt.appearAt) / 0.24);
        // Decelerate quickly so particles feel like they "stick" on the glass
        const stickEase = 1 - Math.pow(1 - localT, 3);
        const x = (pt.sx + (pt.tx - pt.sx) * stickEase) * width;
        const y = (pt.sy + (pt.ty - pt.sy) * stickEase) * height;

        // First stay crisp luminous dots, then swell and fuse into the white background
        const growT = smoothstep(pt.appearAt + 0.06, Math.min(1, pt.appearAt + 0.42), expand);
        const r = (pt.baseR + (pt.fullR - pt.baseR) * growT * growT) * Math.max(0.75, scaleDim);

        const alpha = Math.min(1, localT * 1.45);
        const rgb = pt.warm ? "244, 243, 239" : "255, 255, 255";

        if (growT < 0.15) {
          // Crisp star dot phase
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Expanding soft luminous pool coalescing into solid white
          const grad = ctx.createRadialGradient(x, y, r * 0.22, x, y, r);
          grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.68, `rgba(244, 243, 239, ${(alpha * 0.92).toFixed(3)})`);
          grad.addColorStop(1, "rgba(244, 243, 239, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Final gentle seal so no dark pinpoint gaps remain behind the globe
      const sealAlpha = smoothstep(0.78, 0.99, expand);
      if (sealAlpha > 0.004) {
        ctx.fillStyle = `rgba(244, 243, 239, ${sealAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[25] h-full w-full"
    />
  );
}
