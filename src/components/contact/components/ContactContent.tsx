"use client";

import { ContactLinks } from "@/components/contact/components/ContactLinks";
import { PROFILE } from "@/data/profile";

interface ContactContentProps {
  className?: string;
}

export function ContactContent({ className = "" }: ContactContentProps) {
  return (
    <div className={`flex flex-col gap-7 ${className}`}>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#00A3FF]/90">
          04 / GET IN TOUCH
        </p>
        <h2
          id="contact-heading"
          className="mt-4 text-[clamp(2.5rem,5.4vw,4.75rem)] font-light leading-[0.98] tracking-[-0.03em] text-[#E8EDF5]"
          style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
        >
          Let&apos;s build{" "}
          <span className="italic text-[#00A3FF]">what&apos;s next.</span>
        </h2>
      </div>

      <p className="max-w-md text-[15px] leading-[1.68] text-[#8793A5] sm:text-base">
        Open to internships, backend engineering roles, and AI application
        development opportunities. Based in {PROFILE.location}.
      </p>

      <ContactLinks />
    </div>
  );
}
