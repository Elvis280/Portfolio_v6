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

/**
 * Harmonized Galaxy Dreams cluster variations (midnight navy, cosmic violet,
 * muted lavender, slate blue, teal, and soft pink — zero unrelated neon palettes).
 */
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
      // GD-02 Slate Blue -> Teal
      accentHex: "#6e9cb8",
      accentSoft: "oklch(0.5 0.085 218 / 0.16)",
      accentBorder: "oklch(0.66 0.075 218 / 0.42)",
      worldPos: [-2.8, 0.72, 0.15],
      screenPos: { xPct: 21, yPct: 33 },
      dustCount: 120,
    },
    {
      id: "backend-data",
      index: 1,
      // GD-03/04 Deep Midnight Slate -> Cosmic Violet
      accentHex: "#8d8be6",
      accentSoft: "oklch(0.56 0.16 280 / 0.18)",
      accentBorder: "oklch(0.68 0.13 280 / 0.44)",
      worldPos: [-0.45, -0.78, 0.3],
      screenPos: { xPct: 45, yPct: 67 },
      dustCount: 130,
    },
    {
      id: "ai-ml",
      index: 2,
      // GD-04 Vibrant Violet (signature accent)
      accentHex: "#9e6cf5",
      accentSoft: "oklch(0.6 0.22 292 / 0.18)",
      accentBorder: "oklch(0.72 0.16 296 / 0.46)",
      worldPos: [2.45, 0.68, 0.2],
      screenPos: { xPct: 76, yPct: 34 },
      dustCount: 125,
    },
    {
      id: "tools-infra",
      index: 3,
      // GD-05 Muted Lavender
      accentHex: "#c4b5dc",
      accentSoft: "oklch(0.74 0.09 306 / 0.15)",
      accentBorder: "oklch(0.74 0.09 306 / 0.38)",
      worldPos: [1.95, -1.05, -0.15],
      screenPos: { xPct: 74, yPct: 76 },
      dustCount: 95,
    },
    {
      id: "soft-skills",
      index: 4,
      // GD-01 Muted Pink / Plum support
      accentHex: "#c89bbf",
      accentSoft: "oklch(0.72 0.11 338 / 0.15)",
      accentBorder: "oklch(0.72 0.11 338 / 0.38)",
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
