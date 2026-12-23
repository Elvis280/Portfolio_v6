export interface ProjectExhibit {
  id: string;
  index: string;
  number: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  artworkSrc: string;
  artworkAlt: string;
  plateVariant: "querysmith" | "knowfforge" | "campus-saathi";
  layoutVariant: "editorial-left" | "visual-first" | "asymmetric-split";
  liveUrl?: string;
  repoUrl?: string;
  specimenLabel: string;
}

export interface SecondaryProject {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  repoUrl?: string;
  liveUrl?: string;
  note?: string;
}

/**
 * Primary three exhibits showcased in the pinned horizontal gallery.
 */
export const PROJECT_EXHIBITS: ProjectExhibit[] = [
  {
    id: "project-querysmith",
    index: "03.1",
    number: "01",
    title: "QuerySmith",
    category: "Natural-Language PostgreSQL Assistant",
    description:
      "Natural-language-to-SQL assistant built with an Angular frontend and ASP.NET Core 8 Web API backend. Uses Groq GPT-OSS 120B for SQL generation, Gemini embeddings, PostgreSQL pgvector for semantic schema retrieval, read-only SQL execution, transaction safeguards, and authentication.",
    technologies: [
      "Angular",
      "ASP.NET Core 8",
      "PostgreSQL",
      "pgvector",
      "Gemini Embeddings",
      "Groq GPT-OSS 120B",
    ],
    artworkSrc: "/images/exhibit-querysmith.webp",
    artworkAlt:
      "Abstract obsidian and electric-blue architectural lattice representing QuerySmith",
    plateVariant: "querysmith",
    layoutVariant: "editorial-left",
    liveUrl: "https://query-smith.vercel.app/",
    specimenLabel: "Read-only SQL & Semantic Schema Retrieval",
  },
  {
    id: "project-campus-saathi",
    index: "03.2",
    number: "02",
    title: "Campus Saathi",
    category: "RAG Document Assistant",
    description:
      "Python and FastAPI backend powering document upload, processing, semantic search, FAISS indexing, and context-grounded question answering over academic documents.",
    technologies: [
      "Python",
      "FastAPI",
      "RAG",
      "FAISS",
      "Semantic Search",
      "REST APIs",
    ],
    artworkSrc: "/images/exhibit-campus-saathi.webp",
    artworkAlt:
      "Campus Saathi RAG document assistant interface preview",
    plateVariant: "campus-saathi",
    layoutVariant: "visual-first",
    liveUrl: "https://campussathi.vercel.app/",
    specimenLabel: "FAISS Vector Indexing & Grounded Q&A",
  },
  {
    id: "project-knowfforge",
    index: "03.3",
    number: "03",
    title: "Knowfforge",
    category: "AI Knowledge Base Generator",
    description:
      "Python and FastAPI pipeline for PDF document extraction into structured, source-faithful Markdown output. Preserves document metadata with semantic organization and LLM-assisted classification and validation.",
    technologies: [
      "Python",
      "FastAPI",
      "PDF Extraction",
      "Semantic Organization",
      "LLM Validation",
      "Markdown",
    ],
    artworkSrc: "/images/exhibit-nexa.webp",
    artworkAlt:
      "Abstract concentric orbital rings representing structured knowledge organization in Knowfforge",
    plateVariant: "knowfforge",
    layoutVariant: "asymmetric-split",
    liveUrl: "https://kb-generator.onrender.com/",
    repoUrl: "https://github.com/Elvis280/doc-analysis",
    specimenLabel: "Source-Faithful Markdown Knowledge Pipeline",
  },
];

/**
 * Additional archive exhibits displayed below the pinned horizontal gallery
 * so the three-panel scroll pacing remains balanced and unhurried.
 */
export const SECONDARY_PROJECTS: SecondaryProject[] = [
  {
    id: "project-nexa",
    index: "03.4",
    title: "Nexa",
    category: "AI Agent / Browser Automation",
    description:
      "Modular AI agent documented as a FastAPI client connecting a LangChain ReAct agent powered by Gemini to a remote Playwright MCP server over Streamable HTTP for natural-language browser automation, alongside earlier modular assistant design with multi-turn reasoning, session memory, and tool execution.",
    technologies: [
      "Python",
      "FastAPI",
      "LangChain",
      "Gemini API",
      "Playwright MCP",
      "Streamable HTTP",
    ],
    repoUrl: "https://github.com/Elvis280/NEXA_AI",
  },
  {
    id: "project-retailiq",
    index: "03.5",
    title: "RetailIQ",
    category: "Retail Analytics & Machine Learning",
    description:
      "End-to-end retail analytics workflow covering data preprocessing, feature preparation, customer segmentation, churn prediction, recommendation systems, and demand forecasting on transactional retail data.",
    technologies: [
      "Python",
      "SQL",
      "Data Preprocessing",
      "Segmentation",
      "Churn Prediction",
      "Forecasting",
    ],
    note: "No unverified performance metrics displayed",
  },
];
