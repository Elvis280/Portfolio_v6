"use client";

import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/profile";

const SOCIAL_LINKS = [
  { label: "GitHub", href: PROFILE.github, external: true },
  { label: "LinkedIn", href: PROFILE.linkedin, external: true },
  { label: "LeetCode", href: PROFILE.leetcode, external: true },
];

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Toolbox", href: "#toolbox" },
  { label: "Work", href: "#work" },
  { label: "Journey", href: "#journey" },
  { label: "Contact", href: "#contact" },
];

const noopSubscribe = () => () => {};
const getClientYear = () => new Date().getFullYear();
const getServerYear = () => 2026;

/**
 * Contact invitation, social links & navigation positioned cleanly
 * in the open right-side space directly below "ING".
 */
export function FooterRightContent() {
  return (
    <div className="flex flex-col pt-2">
      {/* Social & navigation columns */}
      <div className="grid grid-cols-2 gap-8">
        <div>
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F3EF]/36">
            Connect
          </p>
          <ul className="flex flex-col gap-2.5" aria-label="Social links">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4F3EF]/76 transition-colors hover:text-[#e6b398]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    className="h-3 w-3 opacity-55 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F3EF]/36">
            Explore
          </p>
          <ul className="flex flex-col gap-2.5" aria-label="Footer navigation">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4F3EF]/58 transition-colors hover:text-[#F4F3EF]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/**
 * Quiet bottom attribution & dynamic copyright bar.
 */
export function FooterAttribution() {
  const year = useSyncExternalStore(noopSubscribe, getClientYear, getServerYear);

  return (
    <div className="relative z-10 mt-auto flex flex-col items-start justify-between gap-2 border-t border-[#F4F3EF]/10 pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4F3EF]/45 sm:flex-row sm:items-center">
      <span>DESIGNED &amp; BUILT BY DEVANSH</span>
      <span>© {year} · The Digital Archive</span>
    </div>
  );
}

export function FooterContent() {
  return (
    <>
      <FooterRightContent />
      <FooterAttribution />
    </>
  );
}
