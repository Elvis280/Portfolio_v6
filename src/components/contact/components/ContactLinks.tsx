"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { PROFILE } from "@/data/profile";

const SOCIAL_ITEMS = [
  {
    label: "GitHub",
    meta: "github.com/Elvis280",
    href: PROFILE.github,
    external: true,
  },
  {
    label: "LinkedIn",
    meta: "linkedin.com/in/devansh-sharma28",
    href: PROFILE.linkedin,
    external: true,
  },
  {
    label: "Email",
    meta: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    external: false,
  },
];

export function ContactLinks() {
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
      // Fallback: open mail client if clipboard API is unavailable
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Prominent email copy CTA with mailto fallback */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label={`Copy email address ${PROFILE.email}`}
          className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#087BFF]/45 bg-[#0B111B]/85 px-5 py-3 text-left transition-all duration-200 hover:border-[#00A3FF] hover:bg-[#087BFF]/14"
        >
          <span className="font-mono text-[12px] tracking-[0.06em] text-[#E8EDF5] sm:text-[13px]">
            {PROFILE.email}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#087BFF]/35 bg-[#087BFF]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#00A3FF] transition-colors group-hover:bg-[#00A3FF]/20">
            {copied ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>COPY</span>
              </>
            )}
          </span>
        </button>

        <a
          href={`mailto:${PROFILE.email}`}
          className="inline-flex items-center gap-2 rounded-full border border-[#E8EDF5]/14 bg-transparent px-4 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8793A5] transition-colors duration-200 hover:border-[#00A3FF]/50 hover:text-[#E8EDF5]"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mail</span>
        </a>
      </div>

      {/* Social links: GitHub, LinkedIn, Email */}
      <div className="flex flex-col divide-y divide-[#E8EDF5]/10 border-y border-[#E8EDF5]/10">
        {SOCIAL_ITEMS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
            className="group flex items-center justify-between py-3.5 transition-colors duration-200"
          >
            <span className="text-[15px] font-light tracking-[-0.01em] text-[#E8EDF5] transition-colors group-hover:text-[#00A3FF]">
              {item.label}
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-[#8793A5] transition-colors group-hover:text-[#E8EDF5]">
              <span className="hidden sm:inline">{item.meta}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#087BFF]/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#00A3FF]"
                aria-hidden="true"
              />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
