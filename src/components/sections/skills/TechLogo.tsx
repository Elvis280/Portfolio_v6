import {
  Compass,
  Database,
  FileCode2,
  Handshake,
  Layers,
  Megaphone,
  Orbit,
  Search,
  Users,
} from "lucide-react";
import {
  siAngular,
  siCss,
  siDocker,
  siDotnet,
  siFastapi,
  siGit,
  siGithub,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siNodedotjs,
  siOllama,
  siPostgresql,
  siPython,
  siQdrant,
  siReact,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

const SIMPLE_ICON_MAP: Record<string, SimpleIcon> = {
  react: siReact,
  nextjs: siNextdotjs,
  angular: siAngular,
  typescript: siTypescript,
  javascript: siJavascript,
  html: siHtml5,
  css: siCss,
  tailwindcss: siTailwindcss,
  python: siPython,
  fastapi: siFastapi,
  "aspnet-core": siDotnet,
  nodejs: siNodedotjs,
  postgresql: siPostgresql,
  git: siGit,
  github: siGithub,
  docker: siDocker,
  "gemini-api": siGooglegemini,
  ollama: siOllama,
  qdrant: siQdrant,
};

/** Very dark brand colors that would vanish on obsidian #070709 stay crisp white */
const DARK_BG_OVERRIDES: Record<string, string> = {
  nextjs: "#f8fafc",
  github: "#f8fafc",
  ollama: "#f8fafc",
};

const LUCIDE_FALLBACK_MAP: Record<
  string,
  { icon: typeof Database; color: string }
> = {
  csharp: { icon: FileCode2, color: "#a78bfa" },
  sql: { icon: Database, color: "#60a5fa" },
  rag: { icon: Layers, color: "#c084fc" },
  embeddings: { icon: Orbit, color: "#818cf8" },
  "vector-search": { icon: Search, color: "#38bdf8" },
  "technical-leadership": { icon: Compass, color: "#7dd3fc" },
  "peer-mentorship": { icon: Users, color: "#38bdf8" },
  "community-building": { icon: Handshake, color: "#60a5fa" },
  "outreach-pr": { icon: Megaphone, color: "#93c5fd" },
};

interface TechLogoProps {
  id: string;
  className?: string;
}

export function TechLogo({ id, className = "h-4 w-4" }: TechLogoProps) {
  const brand = SIMPLE_ICON_MAP[id];
  if (brand) {
    const fill = DARK_BG_OVERRIDES[id] ?? `#${brand.hex}`;
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        fill={fill}
        aria-hidden="true"
        className={className}
      >
        <path d={brand.path} />
      </svg>
    );
  }

  const fallback = LUCIDE_FALLBACK_MAP[id];
  const FallbackIcon = fallback?.icon ?? FileCode2;
  return (
    <FallbackIcon
      className={className}
      style={{ color: fallback?.color ?? "#cbd5e1" }}
      strokeWidth={1.5}
      aria-hidden="true"
    />
  );
}
