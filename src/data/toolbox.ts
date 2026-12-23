export type ToolboxDomainId = "frontend" | "backend" | "ai" | "data";

export type FamiliarityLabel =
  | "PROJECT EXPERIENCE"
  | "WORKING KNOWLEDGE"
  | "CURRENTLY EXPLORING";

export interface ToolboxDomain {
  id: ToolboxDomainId;
  index: string;
  label: string;
  summary: string;
  connections: ToolboxDomainId[];
  /** Normalized SVG coordinates (0–1000 x 0–420) for desktop ecosystem diagram */
  nodePos: { x: number; y: number };
}

export interface ToolboxConnection {
  id: string;
  from: ToolboxDomainId;
  to: ToolboxDomainId;
  label: string;
  /** Cubic bezier SVG path in 1000x420 viewBox */
  d: string;
}

export interface ToolboxTechnology {
  id: string;
  name: string;
  group: "Languages" | "Frontend" | "Backend" | "AI & Intelligence" | "Data & Infrastructure";
  domain: ToolboxDomainId;
  level: FamiliarityLabel;
  description: string;
  projects: { id: string; title: string; href: string }[];
  related: string[];
}

export const TOOLBOX_DOMAINS: ToolboxDomain[] = [
  {
    id: "frontend",
    index: "01",
    label: "FRONTEND",
    summary: "Editorial interfaces, component architecture, and responsive web experiences.",
    connections: ["backend", "ai"],
    nodePos: { x: 185, y: 120 },
  },
  {
    id: "backend",
    index: "02",
    label: "BACKEND",
    summary: "Application APIs, request orchestration, and service integration layers.",
    connections: ["frontend", "ai", "data"],
    nodePos: { x: 500, y: 210 },
  },
  {
    id: "ai",
    index: "03",
    label: "AI & INTELLIGENCE",
    summary: "Language models, local inference, retrieval pipelines, and semantic search.",
    connections: ["frontend", "backend", "data"],
    nodePos: { x: 815, y: 120 },
  },
  {
    id: "data",
    index: "04",
    label: "DATA & INFRASTRUCTURE",
    summary: "Relational storage, vector indexing, containers, and version control.",
    connections: ["backend", "ai"],
    nodePos: { x: 500, y: 345 },
  },
];

export const TOOLBOX_CONNECTIONS: ToolboxConnection[] = [
  {
    id: "frontend-backend",
    from: "frontend",
    to: "backend",
    label: "REST / API Contracts",
    d: "M 185 120 C 310 120, 360 210, 500 210",
  },
  {
    id: "backend-ai",
    from: "backend",
    to: "ai",
    label: "Inference & Orchestration",
    d: "M 500 210 C 640 210, 690 120, 815 120",
  },
  {
    id: "frontend-ai",
    from: "frontend",
    to: "ai",
    label: "Conversational Interfaces",
    d: "M 185 120 C 390 42, 610 42, 815 120",
  },
  {
    id: "backend-data",
    from: "backend",
    to: "data",
    label: "Queries & Persistence",
    d: "M 500 210 L 500 345",
  },
  {
    id: "ai-data",
    from: "ai",
    to: "data",
    label: "Embeddings & Vector Search",
    d: "M 815 120 C 815 260, 680 345, 500 345",
  },
];

const PROJECT_REFS = {
  querysmith: { id: "querysmith", title: "QuerySmith", href: "#project-querysmith" },
  knowfforge: { id: "knowfforge", title: "Knowfforge", href: "#project-knowfforge" },
  campusSaathi: { id: "campus-saathi", title: "Campus Saathi", href: "#project-campus-saathi" },
  nexa: { id: "nexa", title: "Nexa", href: "#project-nexa" },
  retailiq: { id: "retailiq", title: "RetailIQ", href: "#project-retailiq" },
};

export const TOOLBOX_TECHNOLOGIES: ToolboxTechnology[] = [
  // Languages
  {
    id: "python",
    name: "Python",
    group: "Languages",
    domain: "backend",
    level: "PROJECT EXPERIENCE",
    description:
      "Primary language used for FastAPI backends, AI workflows, retrieval pipelines, and retail analytics.",
    projects: [
      PROJECT_REFS.knowfforge,
      PROJECT_REFS.campusSaathi,
      PROJECT_REFS.nexa,
      PROJECT_REFS.retailiq,
    ],
    related: ["FastAPI", "Gemini API", "Ollama", "RAG", "SQL"],
  },
  {
    id: "csharp",
    name: "C#",
    group: "Languages",
    domain: "backend",
    level: "PROJECT EXPERIENCE",
    description:
      "Used alongside ASP.NET Core for structured web APIs and database-backed services.",
    projects: [PROJECT_REFS.querysmith],
    related: ["ASP.NET Core", "PostgreSQL", "SQL"],
  },
  {
    id: "javascript",
    name: "JavaScript",
    group: "Languages",
    domain: "frontend",
    level: "WORKING KNOWLEDGE",
    description:
      "Core scripting language for interactive browser behavior and frontend tooling.",
    projects: [],
    related: ["TypeScript", "React", "Next.js", "Node.js"],
  },
  {
    id: "typescript",
    name: "TypeScript",
    group: "Languages",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "Typed superset of JavaScript used across modern frontend applications including The Digital Archive.",
    projects: [PROJECT_REFS.querysmith],
    related: ["Angular", "React", "Next.js", "JavaScript"],
  },
  {
    id: "sql",
    name: "SQL",
    group: "Languages",
    domain: "data",
    level: "PROJECT EXPERIENCE",
    description:
      "Query language used for relational exploration, transactional analytics, and natural-language-to-SQL generation.",
    projects: [PROJECT_REFS.querysmith, PROJECT_REFS.retailiq],
    related: ["PostgreSQL", "Python", "ASP.NET Core"],
  },

  // Frontend
  {
    id: "angular",
    name: "Angular",
    group: "Frontend",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "Structured frontend framework used for building the QuerySmith conversational interface.",
    projects: [PROJECT_REFS.querysmith],
    related: ["TypeScript", "ASP.NET Core", "HTML", "CSS"],
  },
  {
    id: "react",
    name: "React",
    group: "Frontend",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "Component-based UI library powering interactive state and editorial layouts in this portfolio.",
    projects: [],
    related: ["Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "nextjs",
    name: "Next.js",
    group: "Frontend",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "App Router React framework used to structure and build The Digital Archive.",
    projects: [],
    related: ["React", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "html",
    name: "HTML",
    group: "Frontend",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "Semantic document structure underpinning accessible web navigation and content hierarchy.",
    projects: [PROJECT_REFS.querysmith],
    related: ["CSS", "Tailwind CSS", "Angular", "React"],
  },
  {
    id: "css",
    name: "CSS",
    group: "Frontend",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "Layout systems, custom properties, responsive typography, and design-token theming.",
    projects: [PROJECT_REFS.querysmith],
    related: ["HTML", "Tailwind CSS", "React"],
  },
  {
    id: "tailwindcss",
    name: "Tailwind CSS",
    group: "Frontend",
    domain: "frontend",
    level: "PROJECT EXPERIENCE",
    description:
      "Utility-first styling system paired with centralized CSS variables in this portfolio.",
    projects: [],
    related: ["CSS", "Next.js", "React"],
  },

  // Backend
  {
    id: "aspnet-core",
    name: "ASP.NET Core",
    group: "Backend",
    domain: "backend",
    level: "PROJECT EXPERIENCE",
    description:
      "Backend web framework handling API orchestration, database access, and AI query flows in QuerySmith.",
    projects: [PROJECT_REFS.querysmith],
    related: ["C#", "Angular", "PostgreSQL", "Gemini API"],
  },
  {
    id: "fastapi",
    name: "FastAPI",
    group: "Backend",
    domain: "backend",
    level: "PROJECT EXPERIENCE",
    description:
      "Python API framework powering Knowfforge, Campus Saathi, and Nexa backend services.",
    projects: [PROJECT_REFS.knowfforge, PROJECT_REFS.campusSaathi, PROJECT_REFS.nexa],
    related: ["Python", "Gemini API", "PostgreSQL"],
  },
  {
    id: "nodejs",
    name: "Node.js",
    group: "Backend",
    domain: "backend",
    level: "WORKING KNOWLEDGE",
    description:
      "JavaScript runtime used for build tooling, web servers, and ecosystem scripts.",
    projects: [],
    related: ["JavaScript", "TypeScript", "Next.js"],
  },

  // AI & Intelligence
  {
    id: "gemini-api",
    name: "Gemini API",
    group: "AI & Intelligence",
    domain: "ai",
    level: "PROJECT EXPERIENCE",
    description:
      "Large language model API used for natural-language SQL generation and conversational assistance.",
    projects: [PROJECT_REFS.querysmith, PROJECT_REFS.nexa],
    related: ["Python", "ASP.NET Core", "RAG", "Vector Search"],
  },
  {
    id: "ollama",
    name: "Ollama",
    group: "AI & Intelligence",
    domain: "ai",
    level: "PROJECT EXPERIENCE",
    description:
      "Local model runtime used in Nexa for running language models outside cloud-only APIs.",
    projects: [PROJECT_REFS.nexa],
    related: ["Python", "RAG", "Gemini API"],
  },
  {
    id: "rag",
    name: "Retrieval-Augmented Generation",
    group: "AI & Intelligence",
    domain: "ai",
    level: "PROJECT EXPERIENCE",
    description:
      "Architecture combining document indexing and semantic retrieval with grounded generation.",
    projects: [PROJECT_REFS.campusSaathi, PROJECT_REFS.knowfforge],
    related: ["Embeddings", "Vector Search", "Gemini API", "Ollama"],
  },
  {
    id: "embeddings",
    name: "Embeddings",
    group: "AI & Intelligence",
    domain: "ai",
    level: "WORKING KNOWLEDGE",
    description:
      "Dense vector representations enabling semantic similarity lookup across unstructured text.",
    projects: [],
    related: ["Vector Search", "Retrieval-Augmented Generation", "Qdrant"],
  },
  {
    id: "vector-search",
    name: "Vector Search",
    group: "AI & Intelligence",
    domain: "ai",
    level: "PROJECT EXPERIENCE",
    description:
      "Similarity search technique used to retrieve relevant schema and contextual records in QuerySmith.",
    projects: [PROJECT_REFS.querysmith],
    related: ["Embeddings", "Retrieval-Augmented Generation", "PostgreSQL", "Qdrant"],
  },

  // Data & Infrastructure
  {
    id: "postgresql",
    name: "PostgreSQL",
    group: "Data & Infrastructure",
    domain: "data",
    level: "PROJECT EXPERIENCE",
    description:
      "Relational database connected to QuerySmith for natural-language querying and data storage.",
    projects: [PROJECT_REFS.querysmith],
    related: ["SQL", "ASP.NET Core", "Vector Search"],
  },
  {
    id: "qdrant",
    name: "Qdrant",
    group: "Data & Infrastructure",
    domain: "data",
    level: "CURRENTLY EXPLORING",
    description:
      "Dedicated vector database explored for indexing embeddings and scaling semantic retrieval.",
    projects: [],
    related: ["Vector Search", "Embeddings", "Docker"],
  },
  {
    id: "docker",
    name: "Docker",
    group: "Data & Infrastructure",
    domain: "data",
    level: "CURRENTLY EXPLORING",
    description:
      "Containerization tool for packaging consistent development and service environments.",
    projects: [],
    related: ["PostgreSQL", "Qdrant", "FastAPI"],
  },
  {
    id: "git",
    name: "Git",
    group: "Data & Infrastructure",
    domain: "data",
    level: "WORKING KNOWLEDGE",
    description:
      "Distributed version control used for tracking code history and iterative milestones.",
    projects: [],
    related: ["GitHub"],
  },
  {
    id: "github",
    name: "GitHub",
    group: "Data & Infrastructure",
    domain: "data",
    level: "WORKING KNOWLEDGE",
    description:
      "Repository hosting platform used for source management and sharing portfolio projects.",
    projects: [],
    related: ["Git"],
  },
];

export const TOOLBOX_GROUPS = [
  "Languages",
  "Frontend",
  "Backend",
  "AI & Intelligence",
  "Data & Infrastructure",
] as const;
