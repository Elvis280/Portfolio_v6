"use client";

import {
  FooterAttribution,
  FooterRightContent,
} from "@/components/footer/FooterContent";
import { StretchingWord } from "@/components/footer/StretchingWord";
import { Container } from "@/components/shared/Container";

/**
 * Scroll-driven stretching letters footer.
 * `B`, `O`, and `R` pour downward on the left while contact & navigation links
 * occupy the clean negative space directly beneath `I`, `N`, `G` on the right.
 */
export function Footer() {
  return (
    <footer
      id="archive-footer"
      data-theme="dark"
      className="theme-dark atmosphere-footer relative flex flex-col justify-between overflow-x-clip bg-[var(--surface-dark)] pb-[calc(var(--nav-collapsed-height)+var(--nav-bottom-offset))] pt-12 text-[var(--ink-dark)] sm:pt-20"
    >
      <Container className="flex flex-1 flex-col">
        {/* Introductory label */}
        <div className="mb-8 flex items-center justify-between gap-4 sm:mb-12">
          <p className="font-mono text-[12px] text-[var(--accent-violet-bright)]">
            That&apos;s a wrap
          </p>
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-[#F4F3EF]/10 sm:block"
          />
          <span className="font-mono text-[12px] tabular-nums text-[#F4F3EF]/45">
            Archive · 2026
          </span>
        </div>

        {/* Enormous scroll-driven stretching wordmark with links positioned beneath "ING" */}
        <StretchingWord>
          <FooterRightContent />
        </StretchingWord>

        {/* Quiet bottom attribution & dynamic copyright */}
        <div className="mt-16 md:mt-14">
          <FooterAttribution />
        </div>
      </Container>
    </footer>
  );
}
