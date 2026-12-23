"use client";

import { useEffect, useState } from "react";
import { AwwwardsNav } from "@/components/ui/awwwards-nav";
import {
  NAV_INLINE_ITEMS,
  NAV_MEGA_COLUMNS,
  SECTION_THEME_MAP,
} from "@/data/navigation";

export function AwwwardsNavigation() {
  const [navTheme, setNavTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const sections = Object.keys(SECTION_THEME_MAP)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const updateActiveTheme = () => {
      // Sample the theme directly behind the fixed bottom navigation pill.
      const sampleY = window.innerHeight - 54;
      let active: HTMLElement | undefined;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom >= sampleY) {
          active = section;
          break;
        }
      }

      if (active) {
        const nextTheme = SECTION_THEME_MAP[active.id];
        if (nextTheme) setNavTheme(nextTheme);
      }
    };

    updateActiveTheme();
    window.addEventListener("scroll", updateActiveTheme, { passive: true });
    window.addEventListener("resize", updateActiveTheme);

    return () => {
      window.removeEventListener("scroll", updateActiveTheme);
      window.removeEventListener("resize", updateActiveTheme);
    };
  }, []);

  return (
    <AwwwardsNav
      items={NAV_INLINE_ITEMS}
      columns={NAV_MEGA_COLUMNS}
      moreLabel="Menu"
      navTheme={navTheme}
      ariaLabel="Archive navigation"
    />
  );
}
