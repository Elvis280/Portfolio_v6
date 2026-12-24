"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileText,
  Layers,
  Mail,
} from "lucide-react";
import { GithubLogo, LinkedinLogo } from "@phosphor-icons/react";
import { PROFILE } from "@/data/profile";

export interface SocialItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  external?: boolean;
  download?: boolean;
}

export const LEFT_SOCIALS: SocialItem[] = [
  {
    label: "GitHub",
    href: PROFILE.github,
    icon: GithubLogo,
    external: true,
  },
  {
    label: "LinkedIn",
    href: PROFILE.linkedin,
    icon: LinkedinLogo,
    external: true,
  },
  {
    label: "LeetCode",
    href: PROFILE.leetcode,
    icon: Code2,
    external: true,
  },
];

export const RIGHT_SOCIALS: SocialItem[] = [
  {
    label: "Resume",
    href: PROFILE.resumeUrl,
    icon: FileText,
    external: true,
    download: true,
  },
  {
    label: "Email",
    href: `mailto:${PROFILE.email}`,
    icon: Mail,
    external: false,
  },
  {
    label: "Work",
    href: "#work",
    icon: Layers,
    external: false,
  },
];

const ALL_SOCIALS: SocialItem[] = [...LEFT_SOCIALS, ...RIGHT_SOCIALS];

export function ContactHeadline({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center text-center text-[#E8EDF5] ${className}`}>
      <h2 className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[var(--ink-dark)]">
        Let&apos;s build what&apos;s{" "}
        <span className="font-medium text-[var(--accent-violet-bright)]">next</span>
      </h2>
    </div>
  );
}

interface ContactSocialRailProps {
  variant?: "orbital" | "compact";
  side?: "left" | "right";
  items?: SocialItem[];
  className?: string;
}

export function ContactSocialRail({
  variant = "orbital",
  side = "left",
  items,
  className = "",
}: ContactSocialRailProps) {
  const list =
    items ?? (variant === "compact" ? ALL_SOCIALS : side === "right" ? RIGHT_SOCIALS : LEFT_SOCIALS);

  if (variant === "compact") {
    return (
      <nav
        aria-label="Social links"
        className={`grid grid-cols-2 gap-x-6 gap-y-4 ${className}`}
      >
        {list.map(({ label, href, icon: Icon, external, download }) => (
          <a
            key={label}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            download={download || undefined}
            className="group inline-flex w-fit items-center gap-2.5 text-[14px] font-medium text-[#E8EDF5]/88 transition-colors duration-150 hover:text-white"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-violet-bright)]/80 transition-colors duration-150 group-hover:bg-[var(--accent-violet-bright)]"
            />
            <Icon
              className="h-4 w-4 shrink-0 text-[var(--ink-dark)]/80 transition-colors duration-150 group-hover:text-[var(--accent-violet-bright)]"
              aria-hidden="true"
            />
            <span>{label}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-[var(--accent-lavender)]/75 transition-[color,transform] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-violet-bright)]"
              aria-hidden="true"
            />
          </a>
        ))}
      </nav>
    );
  }

  const isRight = side === "right";
  // Exact horizontal offsets matching the SVG brace points at y=44 (x=16), y=110 (x=4), y=176 (x=16)
  const braceOffsets = isRight
    ? ["mr-[28px]", "mr-[14px]", "mr-[28px]"]
    : ["ml-[28px]", "ml-[14px]", "ml-[28px]"];

  return (
    <nav
      aria-label={isRight ? "Additional links" : "Social links"}
      className={`pointer-events-auto relative flex h-[220px] flex-col justify-between py-[28px] ${
        isRight ? "items-end" : "items-start"
      } ${className}`}
    >
      {/* Slender electric-blue curly brace SVG with its 3 glowing nodes sitting directly on the curve */}
      <svg
        aria-hidden="true"
        viewBox="0 0 36 220"
        fill="none"
        className={`pointer-events-none absolute top-0 h-[220px] w-[36px] ${
          isRight ? "right-0 -scale-x-100" : "left-0"
        }`}
      >
        <defs>
          <linearGradient
            id={`brace-grad-${side}`}
            x1="0"
            y1="0"
            x2="0"
            y2="220"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0" />
            <stop offset="20%" stopColor="#8b5cf6" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#c4b5fd" stopOpacity="0.95" />
            <stop offset="80%" stopColor="#8b5cf6" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 32 6 C 16 14, 16 32, 16 64 C 16 94, 12 106, 4 110 C 12 114, 16 126, 16 156 C 16 188, 16 206, 32 214"
          stroke={`url(#brace-grad-${side})`}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Glowing nodes embedded directly on the brace curve */}
        <circle cx="16" cy="40" r="6" fill="#a78bfa" fillOpacity="0.18" />
        <circle cx="16" cy="40" r="3.2" fill="#c4b5fd" />
        <circle cx="4" cy="110" r="7" fill="#a78bfa" fillOpacity="0.22" />
        <circle cx="4" cy="110" r="3.6" fill="#c4b5fd" />
        <circle cx="16" cy="180" r="6" fill="#a78bfa" fillOpacity="0.18" />
        <circle cx="16" cy="180" r="3.2" fill="#c4b5fd" />
      </svg>

      {list.map(({ label, href, icon: Icon, external, download }, idx) => (
        <a
          key={label}
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          download={download || undefined}
          className={`group relative flex h-[24px] w-fit items-center gap-2.5 text-[var(--ink-dark)]/90 transition-[color,transform] duration-200 hover:text-white ${
            braceOffsets[idx] ?? ""
          } ${
            isRight
              ? "flex-row-reverse hover:-translate-x-1"
              : "flex-row hover:translate-x-1"
          }`}
        >
          <Icon
            className="h-[18px] w-[18px] shrink-0 text-[var(--ink-dark)]/82 transition-colors duration-200 group-hover:text-[var(--accent-violet-bright)]"
            aria-hidden="true"
          />

          <span className="text-[15.5px] font-medium tracking-[0.015em] transition-colors duration-200 group-hover:text-white">
            {label}
          </span>

          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-[var(--accent-lavender)]/75 transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-violet-bright)]"
            aria-hidden="true"
          />
        </a>
      ))}
    </nav>
  );
}

export function ContactEmailCapsule({
  className = "",
}: {
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div
      className={`pointer-events-auto relative inline-flex w-full max-w-full items-center justify-between gap-2.5 rounded-full border border-[var(--accent-lavender)]/35 bg-[var(--gd-03-midnight)]/80 px-4 py-2.5 text-[var(--ink-dark)] backdrop-blur-md transition-colors duration-150 hover:border-[var(--accent-violet-bright)]/70 sm:w-auto sm:px-5 sm:py-2.5 ${className}`}
    >
      {/* Email link opening default mail client via mailto: */}
      <a
        href={`mailto:${PROFILE.email}`}
        className="group inline-flex min-w-0 items-center gap-3 pr-2 transition-colors duration-150 hover:text-white"
      >
        <Mail
          className="h-4 w-4 shrink-0 text-[var(--accent-violet-bright)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="truncate text-[13px] font-medium text-[var(--ink-dark)] sm:text-[14px]">
          {PROFILE.email}
        </span>
      </a>

      {/* Thin vertical divider */}
      <span
        aria-hidden="true"
        className="h-4 w-px shrink-0 bg-[var(--ink-dark)]/18"
      />

      {/* Copy-to-clipboard icon control */}
      <button
        type="button"
        onClick={handleCopyEmail}
        aria-label={
          copied
            ? "Email copied to clipboard"
            : `Copy email address ${PROFILE.email}`
        }
        className="group inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-1.5 py-0.5 text-[var(--accent-violet-bright)] transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-violet-bright)]/70"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span className="font-mono text-[12px] font-medium">
              Copied
            </span>
          </>
        ) : (
          <Copy
            className="h-4 w-4"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
}

export function ContactAvailability({
  className = "",
}: {
  className?: string;
}) {
  return (
    <p
      className={`text-[13px] leading-[1.6] text-[#8793A5] sm:text-[14px] ${className}`}
    >
      Open to internships, backend engineering roles, and AI application
      development opportunities.
    </p>
  );
}

export function ContactPanel() {
  return (
    <div className="flex w-full max-w-[500px] flex-col gap-6 text-[#E8EDF5]">
      <ContactHeadline />
      <ContactSocialRail variant="compact" />
      <ContactEmailCapsule />
      <ContactAvailability />
    </div>
  );
}
