export type SkillClusterId =
  | "frontend"
  | "backend-data"
  | "ai-ml"
  | "tools-infra"
  | "soft-skills";

export interface ClusterVisualConfig {
  id: SkillClusterId;
  index: number;
  accentHex: string;
  accentSoft: string;
  accentBorder: string;
  /** Normalized world anchor in R3F scene space (x: -4..4, y: -2.2..2.2) */
  worldPos: [number, number, number];
  /** Percentage coordinates for crisp accessible HTML overlay anchors */
  screenPos: { xPct: number; yPct: number };
  /** Fine particle density matching About portrait micro-dot clouds */
  dustCount: number;
}

export const SKILLS_PARTICLE_CONFIG = {
  backgroundHex: "#070709",
  ambientStarCount: 90,
  /** Particles streaming along each constellation bridge between connected clusters */
  bridgeParticlesPerLink: 100,
  lineOpacityIdle: 0.14,
  lineOpacityActive: 0.56,
  desktopDpr: [1, 1.25] as [number, number],
  clusters: [
    {
      id: "frontend",
      index: 0,
      accentHex: "#22d3ee",
      accentSoft: "rgba(34, 211, 238, 0.16)",
      accentBorder: "rgba(34, 211, 238, 0.42)",
      worldPos: [-2.8, 0.72, 0.15],
      screenPos: { xPct: 21, yPct: 33 },
      dustCount: 120,
    },
    {
      id: "backend-data",
      index: 1,
      accentHex: "#3b82f6",
      accentSoft: "rgba(59, 130, 246, 0.18)",
      accentBorder: "rgba(59, 130, 246, 0.46)",
      worldPos: [-0.45, -0.78, 0.3],
      screenPos: { xPct: 45, yPct: 67 },
      dustCount: 130,
    },
    {
      id: "ai-ml",
      index: 2,
      accentHex: "#a78bfa",
      accentSoft: "rgba(167, 139, 250, 0.17)",
      accentBorder: "rgba(167, 139, 250, 0.44)",
      worldPos: [2.45, 0.68, 0.2],
      screenPos: { xPct: 76, yPct: 34 },
      dustCount: 125,
    },
    {
      id: "tools-infra",
      index: 3,
      accentHex: "#cbd5e1",
      accentSoft: "rgba(203, 213, 225, 0.14)",
      accentBorder: "rgba(203, 213, 225, 0.36)",
      worldPos: [1.95, -1.05, -0.15],
      screenPos: { xPct: 74, yPct: 76 },
      dustCount: 95,
    },
    {
      id: "soft-skills",
      index: 4,
      accentHex: "#7dd3fc",
      accentSoft: "rgba(125, 211, 252, 0.15)",
      accentBorder: "rgba(125, 211, 252, 0.4)",
      worldPos: [-2.45, -1.02, 0.05],
      screenPos: { xPct: 24, yPct: 74 },
      dustCount: 90,
    },
  ] satisfies ClusterVisualConfig[],
};

export function getClusterConfig(id: SkillClusterId): ClusterVisualConfig {
  return (
    SKILLS_PARTICLE_CONFIG.clusters.find((c) => c.id === id) ??
    SKILLS_PARTICLE_CONFIG.clusters[0]
  );
}
