import {
  TOOLBOX_TECHNOLOGIES,
  type FamiliarityLabel,
} from "@/data/toolbox";
import type { SkillClusterId } from "./skills.config";

export interface SkillNodeItem {
  id: string;
  name: string;
  cluster: SkillClusterId;
  level: FamiliarityLabel;
  description: string;
  projects: { id: string; title: string; href: string }[];
  related: string[];
  /** Relative offset around the cluster anchor in screen percentage */
  offsetPct: { x: number; y: number };
}

export interface SkillClusterData {
  id: SkillClusterId;
  index: string;
  title: string;
  shortLabel: string;
  summary: string;
  connectedTo: SkillClusterId[];
}

export const SKILL_CLUSTERS: SkillClusterData[] = [
  {
    id: "frontend",
    index: "01",
    title: "Frontend",
    shortLabel: "Frontend",
    summary:
      "Component architecture, editorial interfaces, and responsive web experiences.",
    connectedTo: ["backend-data", "ai-ml"],
  },
  {
    id: "backend-data",
    index: "02",
    title: "Backend & Data",
    shortLabel: "Backend & Data",
    summary:
      "API services, relational storage, transactional SQL, and application orchestration.",
    connectedTo: ["frontend", "ai-ml", "tools-infra"],
  },
  {
    id: "ai-ml",
    index: "03",
    title: "AI / Machine Learning",
    shortLabel: "AI / ML",
    summary:
      "Language models, local inference, retrieval pipelines, embeddings, and semantic search.",
    connectedTo: ["frontend", "backend-data", "tools-infra"],
  },
  {
    id: "tools-infra",
    index: "04",
    title: "Tools & Infrastructure",
    shortLabel: "Tools & Infra",
    summary:
      "Version control, source hosting, vector databases, and containerized environments.",
    connectedTo: ["backend-data", "ai-ml"],
  },
  {
    id: "soft-skills",
    index: "05",
    title: "Soft Skills",
    shortLabel: "Soft Skills",
    summary:
      "Technical leadership, peer mentorship, community coordination, and clear outreach built through campus chapters.",
    connectedTo: ["frontend", "backend-data"],
  },
];

/** Map each verified technology in src/data/toolbox.ts into the 4 clusters (zero duplicates, zero invented skills) */
const CLUSTER_MAP: Record<string, SkillClusterId> = {
  // 01. Frontend
  react: "frontend",
  nextjs: "frontend",
  angular: "frontend",
  typescript: "frontend",
  javascript: "frontend",
  html: "frontend",
  css: "frontend",
  tailwindcss: "frontend",

  // 02. Backend & Data
  python: "backend-data",
  fastapi: "backend-data",
  "aspnet-core": "backend-data",
  csharp: "backend-data",
  nodejs: "backend-data",
  sql: "backend-data",
  postgresql: "backend-data",

  // 03. AI / Machine Learning
  "gemini-api": "ai-ml",
  ollama: "ai-ml",
  rag: "ai-ml",
  embeddings: "ai-ml",
  "vector-search": "ai-ml",

  // 04. Tools & Infrastructure
  git: "tools-infra",
  github: "tools-infra",
  docker: "tools-infra",
  qdrant: "tools-infra",
};

const NODE_OFFSETS: Record<string, { x: number; y: number }> = {
  // Frontend
  react: { x: -7, y: -11 },
  nextjs: { x: 4, y: -13 },
  angular: { x: 11, y: -4 },
  typescript: { x: -11, y: 1 },
  javascript: { x: -5, y: 11 },
  html: { x: 6, y: 10 },
  css: { x: 12, y: 5 },
  tailwindcss: { x: -1, y: 18 },

  // Backend & Data
  python: { x: -10, y: -9 },
  fastapi: { x: 2, y: -12 },
  "aspnet-core": { x: 11, y: -3 },
  csharp: { x: -11, y: 4 },
  nodejs: { x: -3, y: 12 },
  sql: { x: 9, y: 9 },
  postgresql: { x: 2, y: 18 },

  // AI / ML
  "gemini-api": { x: -9, y: -10 },
  ollama: { x: 6, y: -12 },
  rag: { x: 11, y: 0 },
  embeddings: { x: -8, y: 8 },
  "vector-search": { x: 5, y: 11 },

  // Tools & Infra
  git: { x: -9, y: -7 },
  github: { x: 4, y: -9 },
  docker: { x: 9, y: 6 },
  qdrant: { x: -6, y: 9 },
};

const SOFT_SKILL_NODES: SkillNodeItem[] = [
  {
    id: "technical-leadership",
    name: "Technical Leadership",
    cluster: "soft-skills",
    level: "PROJECT EXPERIENCE",
    description:
      "Guiding coding sessions and campus technical programming as Technical Lead at AlgoZenith Student Chapter.",
    projects: [{ id: "leadership", title: "AlgoZenith", href: "#checkpoint-leadership" }],
    related: ["Peer Mentorship", "Community Building"],
    offsetPct: { x: -8, y: -9 },
  },
  {
    id: "peer-mentorship",
    name: "Peer Mentorship",
    cluster: "soft-skills",
    level: "PROJECT EXPERIENCE",
    description:
      "Supporting students through hands-on coding guidance, workshops, and collaborative problem solving.",
    projects: [{ id: "leadership", title: "AlgoZenith", href: "#checkpoint-leadership" }],
    related: ["Technical Leadership", "Outreach & PR"],
    offsetPct: { x: 8, y: -8 },
  },
  {
    id: "community-building",
    name: "Community Building",
    cluster: "soft-skills",
    level: "PROJECT EXPERIENCE",
    description:
      "Coordinating events, alumni connections, and peer initiatives with the GeeksforGeeks Student Chapter.",
    projects: [{ id: "community", title: "GFG Chapter", href: "#checkpoint-community" }],
    related: ["Technical Leadership", "Outreach & PR"],
    offsetPct: { x: -7, y: 8 },
  },
  {
    id: "outreach-pr",
    name: "Outreach & PR",
    cluster: "soft-skills",
    level: "PROJECT EXPERIENCE",
    description:
      "Faculty connect, public relations, and alumni coordination across student chapter activities.",
    projects: [{ id: "community", title: "GFG Chapter", href: "#checkpoint-community" }],
    related: ["Community Building", "Peer Mentorship"],
    offsetPct: { x: 8, y: 8 },
  },
];

export const SKILL_NODES: SkillNodeItem[] = [
  ...TOOLBOX_TECHNOLOGIES.map((tech) => ({
    id: tech.id,
    name: tech.name,
    cluster: CLUSTER_MAP[tech.id] ?? "backend-data",
    level: tech.level,
    description: tech.description,
    projects: tech.projects,
    related: tech.related,
    offsetPct: NODE_OFFSETS[tech.id] ?? { x: 0, y: 0 },
  })),
  ...SOFT_SKILL_NODES,
];

export const SKILL_CLUSTER_LINKS: [SkillClusterId, SkillClusterId][] = [
  ["frontend", "backend-data"],
  ["frontend", "ai-ml"],
  ["frontend", "soft-skills"],
  ["backend-data", "ai-ml"],
  ["backend-data", "tools-infra"],
  ["backend-data", "soft-skills"],
  ["ai-ml", "tools-infra"],
];

export function getClusterById(id: SkillClusterId): SkillClusterData {
  return SKILL_CLUSTERS.find((c) => c.id === id) ?? SKILL_CLUSTERS[0];
}
