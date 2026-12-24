import { SECONDARY_PROJECTS } from "@/data/projects";

export interface ArchiveExhibit {
  id: string;
  number: string;
  title: string;
  mood: string;
  description: string;
  technologies: string[];
  /** Unified Galaxy Dreams tokens — cards differ by lighting angle/composition, never separate brand colors */
  accentHex: string;
  accentBorder: string;
  surfaceGradient: string;
  imageSrc?: string;
  imageAlt?: string;
  liveUrl?: string;
  githubUrl?: string;
  isPlaceholder?: boolean;
}

const retailIq = SECONDARY_PROJECTS.find((p) => p.id === "project-retailiq");
const nexa = SECONDARY_PROJECTS.find((p) => p.id === "project-nexa");

const SHARED_ACCENT = "var(--accent-violet-bright)";
const SHARED_BORDER = "oklch(0.74 0.09 306 / 0.24)";

export const ARCHIVE_EXHIBITS: ArchiveExhibit[] = [
  {
    id: "project-retailiq",
    number: "01",
    title: retailIq?.title ?? "RetailIQ",
    mood: "Data intelligence · Retail analytics",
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
    accentHex: SHARED_ACCENT,
    accentBorder: SHARED_BORDER,
    surfaceGradient:
      "radial-gradient(ellipse 70% 60% at 12% 14% in oklch, oklch(0.24 0.07 268 / 0.55) 0%, transparent 72%), var(--gradient-surface-dark)",
    imageSrc: "/images/exhibit-retailiq.webp",
    imageAlt: "RetailIQ retail analytics and machine learning exhibit preview",
  },
  {
    id: "project-nexa",
    number: "02",
    title: nexa?.title ?? "Nexa",
    mood: "Personal AI assistant · Browser automation",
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
    accentHex: SHARED_ACCENT,
    accentBorder: SHARED_BORDER,
    surfaceGradient:
      "radial-gradient(ellipse 72% 58% at 86% 22% in oklch, oklch(0.26 0.085 292 / 0.42) 0%, transparent 72%), var(--gradient-surface-dark)",
    imageSrc: "/images/exhibit-nexa.webp",
    imageAlt: "Nexa personal AI assistant and browser automation exhibit preview",
    githubUrl: nexa?.repoUrl,
  },
  {
    id: "project-carbontwin",
    number: "03",
    title: "CarbonTwin",
    mood: "Environmental intelligence · Simulation",
    description:
      "Environmental intelligence and simulation exhibit. Project details, verified stack, and real application screenshot will be added once published.",
    technologies: [],
    accentHex: SHARED_ACCENT,
    accentBorder: SHARED_BORDER,
    surfaceGradient:
      "radial-gradient(ellipse 68% 62% at 50% 88% in oklch, oklch(0.24 0.07 308 / 0.44) 0%, transparent 74%), var(--gradient-surface-dark)",
    isPlaceholder: true,
  },
];
