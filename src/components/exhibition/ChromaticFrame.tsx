"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ChromaticFrameProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * ChromaticFrame
 *
 * Lightweight, zero-dependency adaptation of Aceternity UI's "Chromatic Image"
 * concept. Uses pointer-driven CSS offsets on `mix-blend-screen` duplicate
 * layers for a restrained electric-blue / muted-peach chromatic split.
 * Automatically skipped on coarse/touch pointers and `prefers-reduced-motion`.
 */
export function ChromaticFrame({ src, alt, className }: ChromaticFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 6, y: ny * 5, active: true });
  };

  const handlePointerLeave = () => {
    setOffset({ x: 0, y: 0, active: false });
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative h-full w-full overflow-hidden bg-[var(--surface-dark)]",
        className,
      )}
    >
      {/* Subtle electric-blue channel split */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-screen transition-[opacity,transform] duration-300 ease-out"
        style={{
          opacity: offset.active ? 0.22 : 0,
          filter: "hue-rotate(16deg) saturate(1.5) brightness(0.9)",
          transform: `translate3d(${-offset.x}px, ${-offset.y * 0.5}px, 0) scale(1.02)`,
        }}
      />

      {/* Subtle muted-peach channel split */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-screen transition-[opacity,transform] duration-300 ease-out"
        style={{
          opacity: offset.active ? 0.14 : 0,
          filter: "sepia(0.8) hue-rotate(-32deg) saturate(1.3) brightness(0.95)",
          transform: `translate3d(${offset.x}px, ${offset.y * 0.5}px, 0) scale(1.02)`,
        }}
      />

      {/* Primary sharp artwork */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="relative z-10 h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)]"
        style={{
          transform: offset.active
            ? `translate3d(${offset.x * 0.35}px, ${offset.y * 0.35}px, 0) scale(1.04)`
            : "translate3d(0, 0, 0) scale(1)",
        }}
      />
    </div>
  );
}
