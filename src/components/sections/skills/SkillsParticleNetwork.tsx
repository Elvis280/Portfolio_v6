"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TechLogo } from "./TechLogo";
import {
  createUniverseParticleMaterial,
  seededRandom,
  syncUniverseUniforms,
} from "@/components/shared/particleEngine";
import {
  getClusterConfig,
  SKILLS_PARTICLE_CONFIG,
  type SkillClusterId,
} from "./skills.config";
import {
  SKILL_CLUSTER_LINKS,
  SKILL_CLUSTERS,
  SKILL_NODES,
  type SkillNodeItem,
} from "./skills.data";
import { cn } from "@/lib/utils";

interface ParticleFieldProps {
  activeClusterIndex: number;
  assembleRef: RefObject<number>;
  convergeRef: RefObject<number>;
  mouseTargetRef: RefObject<{ x: number; y: number; active: number }>;
  reducedMotion: boolean;
}

function UniverseParticles({
  activeClusterIndex,
  assembleRef,
  convergeRef,
  mouseTargetRef,
  reducedMotion,
}: ParticleFieldProps) {
  const { gl, viewport } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const mouseCurrentRef = useRef({ x: 0, y: 0, active: 0 });
  const activeClusterRef = useRef(activeClusterIndex);

  useEffect(() => {
    activeClusterRef.current = activeClusterIndex;
  }, [activeClusterIndex]);

  const material = useMemo(
    () => createUniverseParticleMaterial(gl.getPixelRatio()),
    [gl],
  );

  const geometry = useMemo(() => {
    const rand = seededRandom(202604);
    const { clusters, ambientStarCount, bridgeParticlesPerLink } =
      SKILLS_PARTICLE_CONFIG;

    const clusterDustTotal = clusters.reduce((sum, c) => sum + c.dustCount, 0);
    const coreDomePerCluster = 70;
    const coreDomeTotal = clusters.length * coreDomePerCluster;
    const bridgeTotal = SKILL_CLUSTER_LINKS.length * bridgeParticlesPerLink;
    const count =
      clusterDustTotal + coreDomeTotal + bridgeTotal + ambientStarCount;

    const positions = new Float32Array(count * 3);
    const basePos = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const alphas = new Float32Array(count);
    const clusterAttr = new Float32Array(count);
    const clusterBAttr = new Float32Array(count).fill(-1);
    const fixedAttr = new Float32Array(count);

    let cursor = 0;

    // Exact screen-to-world projection so every particle dome lands dead-center ON its HTML node at any viewport ratio
    const clusterWorld = new Map<SkillClusterId, [number, number, number]>();
    for (const c of clusters) {
      const wx = (c.screenPos.xPct / 100 - 0.5) * viewport.width;
      const wy = (0.5 - c.screenPos.yPct / 100) * viewport.height;
      clusterWorld.set(c.id, [wx, wy, 0]);
    }

    // 1. Dense organic micro-dot clouds matching About's portrait particles
    for (const cluster of clusters) {
      const tint = new THREE.Color(cluster.accentHex);
      const [cx, cy, cz] = clusterWorld.get(cluster.id) ?? cluster.worldPos;

      for (let i = 0; i < cluster.dustCount; i++) {
        const arm = i % 3;
        const armOffset = (arm / 3) * Math.PI * 2;
        const radius = Math.pow(rand(), 1.35) * 1.45;
        const angle =
          rand() < 0.65
            ? armOffset + radius * 1.35 + (rand() - 0.5) * 0.95
            : rand() * Math.PI * 2;

        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius * 0.72;
        const pz = cz + (rand() - 0.5) * 0.75;

        const idx3 = cursor * 3;
        positions[idx3] = px;
        positions[idx3 + 1] = py;
        positions[idx3 + 2] = pz;
        basePos[idx3] = px;
        basePos[idx3 + 1] = py;
        basePos[idx3 + 2] = pz;

        colors[idx3] = tint.r;
        colors[idx3 + 1] = tint.g;
        colors[idx3 + 2] = tint.b;

        const coreWeight = 1 - Math.min(1, radius / 1.45);
        sizes[cursor] = 1.5 + rand() * 0.95 + coreWeight * 0.8;
        seeds[cursor] = rand();
        alphas[cursor] = 0.24 + coreWeight * 0.68 + rand() * 0.08;
        clusterAttr[cursor] = cluster.index;
        cursor++;
      }

      // Tight glowing particle core locked dead-center ON the node anchor
      const domeColor = new THREE.Color("#f0f9ff");
      for (let i = 0; i < coreDomePerCluster; i++) {
        const theta = rand() * Math.PI * 2;
        const r = Math.pow(rand(), 2.0) * 0.14;
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        const pz = cz;

        const idx3 = cursor * 3;
        positions[idx3] = px;
        positions[idx3 + 1] = py;
        positions[idx3 + 2] = pz;
        basePos[idx3] = px;
        basePos[idx3 + 1] = py;
        basePos[idx3 + 2] = pz;

        const mixT = Math.min(1, r / 0.14);
        colors[idx3] = domeColor.r * (1 - mixT) + tint.r * mixT;
        colors[idx3 + 1] = domeColor.g * (1 - mixT) + tint.g * mixT;
        colors[idx3 + 2] = domeColor.b * (1 - mixT) + tint.b * mixT;

        sizes[cursor] = 2.6 + (1 - mixT) * 1.9 + rand() * 0.45;
        seeds[cursor] = 0.85 + rand() * 0.15;
        alphas[cursor] = 0.82 + (1 - mixT) * 0.18;
        clusterAttr[cursor] = cluster.index;
        fixedAttr[cursor] = 1.0;
        cursor++;
      }
    }

    // 2. Constellation bridge filaments streaming fine particles between exact node anchors
    for (const [fromId, toId] of SKILL_CLUSTER_LINKS) {
      const a = getClusterConfig(fromId);
      const b = getClusterConfig(toId);
      const aw = clusterWorld.get(fromId) ?? a.worldPos;
      const bw = clusterWorld.get(toId) ?? b.worldPos;
      const colA = new THREE.Color(a.accentHex);
      const colB = new THREE.Color(b.accentHex);
      const midColor = new THREE.Color();

      for (let i = 0; i < bridgeParticlesPerLink; i++) {
        // Evenly spaced along the curve for a sharp, continuous particle filament
        const t = (i + 0.5) / bridgeParticlesPerLink;
        const curveOffset = Math.sin(t * Math.PI) * 0.18;
        const perpX = -(bw[1] - aw[1]);
        const perpY = bw[0] - aw[0];
        const perpLen = Math.hypot(perpX, perpY) || 1;
        const unitPerpX = perpX / perpLen;
        const unitPerpY = perpY / perpLen;
        const radialJitter = (rand() - 0.5) * 0.028;

        const px =
          aw[0] +
          (bw[0] - aw[0]) * t +
          unitPerpX * (curveOffset + radialJitter);
        const py =
          aw[1] +
          (bw[1] - aw[1]) * t +
          unitPerpY * (curveOffset + radialJitter);
        const pz = (rand() - 0.5) * 0.04;

        midColor.copy(colA).lerp(colB, t);

        const idx3 = cursor * 3;
        positions[idx3] = px;
        positions[idx3 + 1] = py;
        positions[idx3 + 2] = pz;
        basePos[idx3] = px;
        basePos[idx3 + 1] = py;
        basePos[idx3 + 2] = pz;

        colors[idx3] = midColor.r;
        colors[idx3 + 1] = midColor.g;
        colors[idx3 + 2] = midColor.b;

        sizes[cursor] = 1.6 + rand() * 0.55;
        seeds[cursor] = rand();
        alphas[cursor] = 0.62 + Math.sin(t * Math.PI) * 0.34;
        clusterAttr[cursor] = a.index;
        clusterBAttr[cursor] = b.index;
        cursor++;
      }
    }

    // 3. Sparse ambient cosmic dust across negative space
    const dustColor = new THREE.Color("#dbeafe");
    for (let i = 0; i < ambientStarCount; i++) {
      const px = (rand() - 0.5) * 11.5;
      const py = (rand() - 0.5) * 5.6;
      const pz = (rand() - 0.5) * 2.5 - 0.5;

      const idx3 = cursor * 3;
      positions[idx3] = px;
      positions[idx3 + 1] = py;
      positions[idx3 + 2] = pz;
      basePos[idx3] = px;
      basePos[idx3 + 1] = py;
      basePos[idx3 + 2] = pz;

      colors[idx3] = dustColor.r;
      colors[idx3 + 1] = dustColor.g;
      colors[idx3 + 2] = dustColor.b;

      sizes[cursor] = 0.9 + rand() * 1.15;
      seeds[cursor] = rand();
      alphas[cursor] = 0.14 + rand() * 0.28;
      clusterAttr[cursor] = -1;
      cursor++;
    }

    // Full-screen uniform scatter matching PortraitParticles.tsx (Hero -> About movement)
    for (let i = 0; i < count; i++) {
      const idx3 = i * 3;
      scatterPos[idx3] = (rand() - 0.5) * viewport.width * 1.25;
      scatterPos[idx3 + 1] = (rand() - 0.5) * viewport.height * 1.25;
      scatterPos[idx3 + 2] = (rand() - 0.5) * 6;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aBasePos", new THREE.BufferAttribute(basePos, 3));
    geo.setAttribute("aScatterPos", new THREE.BufferAttribute(scatterPos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute("aCluster", new THREE.BufferAttribute(clusterAttr, 1));
    geo.setAttribute("aClusterB", new THREE.BufferAttribute(clusterBAttr, 1));
    geo.setAttribute("aFixed", new THREE.BufferAttribute(fixedAttr, 1));
    return geo;
  }, [viewport.width, viewport.height]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const mat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (!mat) return;

    const tgt = mouseTargetRef.current;
    const cur = mouseCurrentRef.current;
    cur.x += (tgt.x - cur.x) * 0.08;
    cur.y += (tgt.y - cur.y) * 0.08;
    cur.active += (tgt.active - cur.active) * 0.07;

    syncUniverseUniforms(mat, {
      elapsed: reducedMotion ? 0 : clock.elapsedTime,
      assemble: reducedMotion ? 1 : assembleRef.current,
      converge: convergeRef.current,
      mouseX: cur.x,
      mouseY: cur.y,
      mouseActive: cur.active,
      activeCluster: activeClusterRef.current,
    });
  });

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}

interface SkillsParticleNetworkProps {
  activeCluster: SkillClusterId | null;
  selectedSkillId: string | null;
  hoveredCluster: SkillClusterId | null;
  assembleRef: RefObject<number>;
  convergeRef: RefObject<number>;
  overlayRef?: RefObject<HTMLDivElement | null>;
  onHoverCluster: (id: SkillClusterId | null) => void;
  onSelectCluster: (id: SkillClusterId) => void;
  onSelectSkill: (skill: SkillNodeItem) => void;
}

export function SkillsParticleNetwork({
  activeCluster,
  selectedSkillId,
  hoveredCluster,
  assembleRef,
  convergeRef,
  overlayRef,
  onHoverCluster,
  onSelectCluster,
  onSelectSkill,
}: SkillsParticleNetworkProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mouseTargetRef = useRef({ x: 0, y: 0, active: 0 });
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const focusedCluster = hoveredCluster ?? activeCluster;
  const focusedConfig = focusedCluster
    ? getClusterConfig(focusedCluster)
    : null;
  const selectedSkill = selectedSkillId
    ? SKILL_NODES.find((n) => n.id === selectedSkillId) ?? null
    : null;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mq.matches);
    updateMotion();
    mq.addEventListener("change", updateMotion);

    const el = wrapRef.current;
    if (!el) {
      return () => mq.removeEventListener("change", updateMotion);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "420px" },
    );
    observer.observe(el);

    return () => {
      mq.removeEventListener("change", updateMotion);
      observer.disconnect();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    mouseTargetRef.current.x = nx * 4.2;
    mouseTargetRef.current.y = ny * 2.4;
    mouseTargetRef.current.active = 1;
  };

  const handlePointerLeave = () => {
    mouseTargetRef.current.active = 0;
    onHoverCluster(null);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-full w-full overflow-hidden bg-[#070709]"
    >
      {/* About section exact background: #080808 + dimmed hero-bg.webp (0.22) + cool cosmic rim aura */}
      <Image
        src="/images/hero-bg.webp"
        alt=""
        fill
        sizes="100vw"
        aria-hidden="true"
        className="pointer-events-none z-0 scale-105 object-cover object-center opacity-[0.22]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 60% at 72% 48%, rgba(124, 181, 255, 0.14), transparent 72%), radial-gradient(ellipse 40% 42% at 24% 58%, rgba(57, 139, 255, 0.08), transparent 70%)",
        }}
      />

      {/* Seamless obsidian top/bottom vignette blending into About & Projects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,8,8,0.5) 0%, rgba(8,8,8,0) 24%, rgba(8,8,8,0) 76%, #070709 100%)",
        }}
      />

      {/* Shared R3F WebGL particle engine (renders only while section is in view) */}
      {inView && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <Canvas
            camera={{ position: [0, 0, 5.4], fov: 44 }}
            dpr={SKILLS_PARTICLE_CONFIG.desktopDpr}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            frameloop={reducedMotion ? "demand" : "always"}
          >
            <UniverseParticles
              activeClusterIndex={focusedConfig ? focusedConfig.index : -1}
              assembleRef={assembleRef}
              convergeRef={convergeRef}
              mouseTargetRef={mouseTargetRef}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </div>
      )}

      {/* Local technology spoke lines radiating inside the focused cluster (cluster-to-cluster links use colored particle streams) */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
      >
        {/* Local technology spoke lines radiating inside the focused cluster */}
        {focusedCluster &&
          focusedConfig &&
          SKILL_NODES.filter((n) => n.cluster === focusedCluster).map((node) => {
            const anchor = getClusterConfig(node.cluster).screenPos;
            const isSelected = node.id === selectedSkillId;
            const isRelated = Boolean(
              selectedSkill?.related.some(
                (rel) => rel.toLowerCase() === node.name.toLowerCase(),
              ),
            );
            return (
              <line
                key={`spoke-${node.id}`}
                x1={anchor.xPct}
                y1={anchor.yPct}
                x2={anchor.xPct + node.offsetPct.x}
                y2={anchor.yPct + node.offsetPct.y}
                stroke={focusedConfig.accentHex}
                strokeWidth={isSelected ? 0.35 : 0.2}
                strokeOpacity={isSelected ? 0.9 : isRelated ? 0.58 : 0.28}
                className="transition-[stroke-opacity,stroke-width] duration-200"
              />
            );
          })}
      </svg>

      {/* Interactive cluster anchors (keyboard & touch accessible, revealed as particles assemble) */}
      <div
        ref={overlayRef}
        className="relative z-10 h-full w-full will-change-[opacity,transform]"
        style={{ opacity: reducedMotion ? 1 : 0 }}
      >
        {/* Cluster anchors (particle core domes stay crisp directly in WebGL) */}
        {SKILL_CLUSTERS.map((cluster) => {
          const cfg = getClusterConfig(cluster.id);
          const isFocused = focusedCluster === null || cluster.id === focusedCluster;
          const isSelected = cluster.id === activeCluster;

          return (
            <button
              key={cluster.id}
              type="button"
              aria-pressed={isSelected}
              onMouseEnter={() => onHoverCluster(cluster.id)}
              onMouseLeave={() => onHoverCluster(null)}
              onFocus={() => onSelectCluster(cluster.id)}
              onClick={() => onSelectCluster(cluster.id)}
              style={{
                left: `${cfg.screenPos.xPct}%`,
                top: `${cfg.screenPos.yPct}%`,
              }}
              className={cn(
                "group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-lg px-3 py-2 text-center transition-[opacity,transform] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60a5fa]",
                isFocused
                  ? "opacity-100"
                  : "opacity-55 hover:opacity-95",
              )}
            >
              <span className="mt-9 block whitespace-nowrap text-[13px] font-medium text-[#E8EDF5] sm:text-[14px]">
                {cluster.shortLabel}
              </span>
            </button>
          );
        })}

        {/* Desktop interactive technology logo nodes inside the focused cluster */}
        <div className="hidden sm:block">
          {focusedCluster &&
            SKILL_NODES.filter((n) => n.cluster === focusedCluster).map((node) => {
              const cfg = getClusterConfig(node.cluster);
              const isSelected = node.id === selectedSkillId;
              const isRelated = Boolean(
                selectedSkill?.related.some(
                  (rel) => rel.toLowerCase() === node.name.toLowerCase(),
                ),
              );
              const nx = cfg.screenPos.xPct + node.offsetPct.x;
              const ny = cfg.screenPos.yPct + node.offsetPct.y;

              return (
                <button
                  key={node.id}
                  type="button"
                  aria-label={node.name}
                  title={node.name}
                  aria-pressed={isSelected}
                  onClick={() => onSelectSkill(node)}
                  style={{
                    left: `${nx}%`,
                    top: `${ny}%`,
                    borderColor: isSelected
                      ? cfg.accentHex
                      : isRelated
                        ? cfg.accentBorder
                        : "rgba(232,237,245,0.16)",
                    color: isSelected
                      ? "#f8fafc"
                      : isRelated
                        ? cfg.accentHex
                        : "#cbd5e1",
                    backgroundColor: isSelected
                      ? "rgba(18,24,36,0.94)"
                      : "rgba(7,7,9,0.82)",
                  }}
                  className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border transition-[background-color,border-color,color] duration-150 hover:border-[#E8EDF5]/45 hover:bg-[#121824] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60a5fa] sm:h-[52px] sm:w-[52px]"
                >
                  <TechLogo id={node.id} className="h-6 w-6 sm:h-7 sm:w-7" />
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
