import type {
  AwwwardsNavColumn,
  AwwwardsNavLink,
} from "@/components/ui/awwwards-nav";
import { PROFILE } from "@/data/profile";

export const NAV_INLINE_ITEMS: AwwwardsNavLink[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export const NAV_MEGA_COLUMNS: AwwwardsNavColumn[] = [
  {
    title: "EXPLORE",
    links: [
      { label: "Home", href: "#home" },
      { label: "About", href: "#about" },
      { label: "Toolbox", href: "#toolbox" },
      { label: "Journey", href: "#journey" },
    ],
  },
  {
    title: "SELECTED WORK",
    links: [
      { label: "QuerySmith", href: "#project-querysmith" },
      { label: "Knowfforge", href: "#project-knowfforge" },
      { label: "Campus Saathi", href: "#project-campus-saathi" },
      { label: "Nexa", href: "#project-nexa" },
      { label: "RetailIQ", href: "#project-retailiq" },
    ],
  },
  {
    title: "CONNECT",
    links: [
      { label: "GitHub", href: PROFILE.github },
      { label: "LinkedIn", href: PROFILE.linkedin },
      { label: "LeetCode", href: PROFILE.leetcode },
      { label: "Resume", href: PROFILE.resumeUrl },
      { label: "Contact", href: "#contact" },
    ],
  },
];

export const SECTION_THEME_MAP: Record<string, "dark" | "light"> = {
  home: "dark",
  about: "dark",
  work: "dark",
  "additional-work": "dark",
  toolbox: "light",
  journey: "dark",
  contact: "dark",
  "archive-footer": "dark",
};
