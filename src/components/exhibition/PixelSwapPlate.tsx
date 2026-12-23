"use client";

import { ChromaticFrame } from "@/components/exhibition/ChromaticFrame";
import type { ProjectExhibit } from "@/data/projects";

export function ProjectLogoMark({
  variant,
  className = "h-10 w-10 sm:h-11 sm:w-11",
}: {
  variant: ProjectExhibit["plateVariant"];
  className?: string;
}) {
  if (variant === "querysmith") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`shrink-0 text-[#E8EDF5] ${className}`}
        aria-hidden="true"
      >
        <ellipse
          cx="60"
          cy="34"
          rx="32"
          ry="12"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          d="M 28 34 V 60 C 28 66.6 42.3 72 60 72 C 77.7 72 92 66.6 92 60 V 34"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          d="M 28 60 V 86 C 28 92.6 42.3 98 60 98 C 77.7 98 92 92.6 92 86 V 60"
          stroke="currentColor"
          strokeWidth="4"
          strokeOpacity="0.6"
        />
        <path
          d="M 60 44 L 64 54 L 74 58 L 64 62 L 60 72 L 56 62 L 46 58 L 56 54 Z"
          fill="#00A3FF"
        />
      </svg>
    );
  }

  if (variant === "campus-saathi") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`shrink-0 text-[#E8EDF5] ${className}`}
        aria-hidden="true"
      >
        <rect
          x="28"
          y="26"
          width="48"
          height="64"
          rx="6"
          stroke="currentColor"
          strokeWidth="4"
          strokeOpacity="0.45"
        />
        <rect
          x="44"
          y="30"
          width="48"
          height="64"
          rx="6"
          fill="#070709"
          stroke="currentColor"
          strokeWidth="4"
        />
        <line
          x1="56"
          y1="50"
          x2="80"
          y2="50"
          stroke="#00A3FF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="56"
          y1="62"
          x2="78"
          y2="62"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <line
          x1="56"
          y1="74"
          x2="70"
          y2="74"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
      </svg>
    );
  }

  // knowfforge
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={`shrink-0 text-[#E8EDF5] ${className}`}
      aria-hidden="true"
    >
      <circle
        cx="60"
        cy="60"
        r="38"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeOpacity="0.38"
      />
      <ellipse
        cx="60"
        cy="60"
        rx="38"
        ry="16"
        stroke="currentColor"
        strokeWidth="3.5"
        transform="rotate(-28 60 60)"
      />
      <ellipse
        cx="60"
        cy="60"
        rx="38"
        ry="16"
        stroke="#087BFF"
        strokeWidth="3.5"
        transform="rotate(28 60 60)"
      />
      <circle cx="60" cy="60" r="7" fill="#00A3FF" />
    </svg>
  );
}

interface PixelSwapPlateProps {
  exhibit: ProjectExhibit;
}

/**
 * Clean, unobstructed project screenshot frame.
 */
export function PixelSwapPlate({ exhibit }: PixelSwapPlateProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[var(--bg-elevated)]">
      <ChromaticFrame
        src={exhibit.artworkSrc}
        alt={exhibit.artworkAlt}
        className="absolute inset-0"
      />
    </div>
  );
}
