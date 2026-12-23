import { SECONDARY_PROJECTS } from "@/data/projects";

export interface ArchiveExhibit {
  id: string;
  number: string;
  title: string;
  mood: string;
  description: string;
  technologies: string[];
  /** Accent color tokens distinguishing each exhibit inside the shared cosmic backdrop */
  accentHex: string;
  accentSoftHex: string;
  accentBorder: string;
  accentGlow: string;
  imageSrc?: string;
  imageAlt?: string;
  liveUrl?: string;
  githubUrl?: string;
  isPlaceholder?: boolean;
}

const retailIq = SECONDARY_PROJECTS.find((p) => p.id === "project-retailiq");
const nexa = SECONDARY_PROJECTS.find((p) => p.id === "project-nexa");

export const ARCHIVE_EXHIBITS: ArchiveExhibit[] = [
  {
    id: "project-retailiq",
    number: "01",
    title: retailIq?.title ?? "RetailIQ",
    mood: "Data Intelligence · Retail Analytics",
    description:
      retailIq?.description ??
      "End-to-end retail analytics workflow covering data preprocessing, feature preparation, customer segmentation, churn prediction, recommendation systems, and demand forecasting on transactional retail data.",
    technologies: retailIq?.technologies ?? [
      "Python",
      "SQL",
      "Data Preprocessing",
      "Segmentation",
      "Churn Prediction",
      "Forecasting",
    ],
    accentHex: "#f59e0b",
    accentSoftHex: "rgba(245, 158, 11, 0.14)",
    accentBorder: "rgba(251, 146, 60, 0.34)",
    accentGlow: "rgba(245, 158, 11, 0.18)",
    imageSrc: "/images/exhibit-retailiq.webp",
    imageAlt: "RetailIQ retail analytics and machine learning exhibit preview",
  },
  {
    id: "project-nexa",
    number: "02",
    title: nexa?.title ?? "Nexa",
    mood: "Personal AI Assistant · Intelligence",
    description:
      nexa?.description ??
      "Modular AI agent documented as a FastAPI client connecting a LangChain ReAct agent powered by Gemini to a remote Playwright MCP server over Streamable HTTP for natural-language browser automation.",
    technologies: nexa?.technologies ?? [
      "Python",
      "FastAPI",
      "LangChain",
      "Gemini API",
      "Playwright MCP",
      "Streamable HTTP",
    ],
    accentHex: "#a78bfa",
    accentSoftHex: "rgba(139, 92, 246, 0.15)",
    accentBorder: "rgba(167, 139, 250, 0.36)",
    accentGlow: "rgba(139, 92, 246, 0.2)",
    imageSrc: "/images/exhibit-nexa.webp",
    imageAlt: "Nexa personal AI assistant and browser automation exhibit preview",
    githubUrl: nexa?.repoUrl,
  },
  {
    id: "project-carbontwin",
    number: "03",
    title: "CarbonTwin",
    mood: "Environmental Intelligence · Simulation",
    description:
      "Environmental intelligence and simulation exhibit. Project details, verified stack, and real application screenshot will be added once published.",
    technologies: [],
    accentHex: "#22d3ee",
    accentSoftHex: "rgba(6, 182, 212, 0.14)",
    accentBorder: "rgba(34, 211, 238, 0.36)",
    accentGlow: "rgba(6, 182, 212, 0.18)",
    isPlaceholder: true,
  },
];
