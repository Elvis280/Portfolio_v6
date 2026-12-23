"use client";

import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { List, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/**
 * Awwwards Nav
 *
 * Based on the official Vengeance UI `awwwards-nav` registry component
 * (`https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/awwwards-nav.json`).
 *
 * Targeted milestone enhancements layered onto the official API:
 * - Adaptive CSS-variable glass surface (`data-nav-theme="light" | "dark"`)
 * - Close panel on mega-menu link click
 * - Close panel on Escape key (restoring focus to the toggle control)
 * - Reduced-motion support via `prefers-reduced-motion`
 * - Responsive mobile layout (2-column grid for mega-menu, tighter inline items)
 */

export interface AwwwardsNavLink {
  label: string;
  href: string;
}

export interface AwwwardsNavColumn {
  /** Column heading shown above its links. */
  title: string;
  /** Links listed under the heading. */
  links: AwwwardsNavLink[];
}

export interface AwwwardsNavProps {
  /** Inline links shown in the collapsed bar. Defaults to a sample set. */
  items?: AwwwardsNavLink[];
  /** Columns revealed in the expanded mega-menu. Defaults to a sample set. */
  columns?: AwwwardsNavColumn[];
  /** Label on the expand/collapse button. Defaults to "More". */
  moreLabel?: string;
  /** Called whenever the panel opens (true) or closes (false). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Extra class names for the root nav. Use this to position it —
   * e.g. `fixed bottom-6 left-1/2 -translate-x-1/2` (default) or
   * `absolute` inside a positioned parent.
   */
  className?: string;
  /** Accessible label for the navigation landmark. */
  ariaLabel?: string;
  /** Optional theme override applied to `data-nav-theme`. */
  navTheme?: "dark" | "light";
}

const DEFAULT_ITEMS: AwwwardsNavLink[] = [
  { label: "Home", href: "#" },
  { label: "Nominees", href: "#" },
  { label: "Directory", href: "#" },
  { label: "Collections", href: "#" },
];

const DEFAULT_COLUMNS: AwwwardsNavColumn[] = [
  {
    title: "Awards",
    links: [
      { label: "Winners", href: "#" },
      { label: "Site of the Day", href: "#" },
      { label: "Nominees", href: "#" },
    ],
  },
  {
    title: "Inspiration",
    links: [
      { label: "Collections", href: "#" },
      { label: "Elements", href: "#" },
      { label: "Resources", href: "#" },
    ],
  },
  {
    title: "Directory",
    links: [
      { label: "Professionals", href: "#" },
      { label: "Agencies", href: "#" },
      { label: "Freelancers", href: "#" },
    ],
  },
  {
    title: "Market",
    links: [
      { label: "Jobs", href: "#" },
      { label: "New Events", href: "#" },
      { label: "Products", href: "#" },
    ],
  },
];

const COLLAPSED_HEIGHT = 60;
const DESKTOP_EXPANDED_HEIGHT = 370;
const MOBILE_EXPANDED_HEIGHT = 416;

function getExpandedHeight() {
  if (typeof window === "undefined") return DESKTOP_EXPANDED_HEIGHT;
  return window.innerWidth < 640
    ? MOBILE_EXPANDED_HEIGHT
    : DESKTOP_EXPANDED_HEIGHT;
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function AwwwardsNav({
  items = DEFAULT_ITEMS,
  columns = DEFAULT_COLUMNS,
  moreLabel = "More",
  onOpenChange,
  className,
  ariaLabel = "Primary navigation",
  navTheme = "dark",
}: AwwwardsNavProps) {
  const navRef = useRef<HTMLElement>(null);
  const navTopRef = useRef<HTMLDivElement>(null);
  const navItemsRef = useRef<HTMLDivElement>(null);
  const navHomeRef = useRef<HTMLButtonElement>(null);

  const openRef = useRef(false);
  const animatingRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);

  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const setMenuOpen = useCallback((opening: boolean, force = false) => {
    const nav = navRef.current;
    const navTop = navTopRef.current;
    const navItems = navItemsRef.current;
    const navHome = navHomeRef.current;
    if (!nav || !navTop || !navItems || !navHome) return;
    if (openRef.current === opening) return;
    if (animatingRef.current && !force) return;

    gsap.killTweensOf([nav, navTop, navItems, navHome]);

    openRef.current = opening;
    onOpenChangeRef.current?.(opening);

    const reduced = prefersReducedMotion();
    const targetHeight = opening ? getExpandedHeight() : COLLAPSED_HEIGHT;

    if (reduced) {
      setIsOpen(opening);
      animatingRef.current = false;
      gsap.set(nav, { height: targetHeight });
      gsap.set(navTop, {
        opacity: opening ? 1 : 0,
        scale: opening ? 1 : 0.9,
        display: opening ? "block" : "none",
      });
      gsap.set(navItems, {
        opacity: opening ? 0 : 1,
        display: opening ? "none" : "flex",
      });
      gsap.set(navHome, { flexGrow: opening ? 1 : 0 });
      return;
    }

    animatingRef.current = true;

    if (opening) {
      gsap.to(nav, {
        height: targetHeight,
        duration: 0.75,
        ease: "power4.inOut",
      });
      gsap.to(navItems, {
        opacity: 0,
        duration: 0.1,
        onComplete: () => gsap.set(navItems, { display: "none" }),
      });
      gsap.to(navHome, {
        flexGrow: 1,
        duration: 0.2,
        ease: "power4.inOut",
        onComplete: () => setIsOpen(true),
      });
      gsap.to(navTop, {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        delay: 0.45,
        onStart: () => gsap.set(navTop, { display: "block" }),
        onComplete: () => {
          animatingRef.current = false;
        },
      });
    } else {
      gsap.to(nav, {
        height: COLLAPSED_HEIGHT,
        duration: 0.65,
        ease: "power4.inOut",
        delay: 0.15,
      });
      gsap.to(navTop, {
        opacity: 0,
        scale: 0.94,
        duration: 0.18,
        onComplete: () => gsap.set(navTop, { display: "none" }),
      });
      gsap.to(navHome, {
        flexGrow: 0,
        duration: 0.2,
        ease: "power4.inOut",
        onComplete: () => setIsOpen(false),
      });
      gsap.to(navItems, {
        opacity: 1,
        duration: 0.2,
        delay: 0.42,
        onStart: () => gsap.set(navItems, { display: "flex" }),
        onComplete: () => {
          animatingRef.current = false;
        },
      });
    }
  }, []);

  const toggle = useCallback(() => {
    setMenuOpen(!openRef.current);
  }, [setMenuOpen]);

  // Establish the collapsed baseline imperatively (matches the source's gsap.set).
  useEffect(() => {
    const nav = navRef.current;
    const navTop = navTopRef.current;
    const navItems = navItemsRef.current;
    const navHome = navHomeRef.current;
    if (!nav || !navTop || !navItems || !navHome) return;

    gsap.set(nav, { height: COLLAPSED_HEIGHT });
    gsap.set(navTop, { opacity: 0, scale: 0.94, display: "none" });
    gsap.set(navItems, { opacity: 1, display: "flex" });
    gsap.set(navHome, { flexGrow: 0 });

    return () => {
      gsap.killTweensOf([nav, navTop, navItems, navHome]);
    };
  }, []);

  // Dismiss expanded mega-menu on Escape and return focus to toggle.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && openRef.current) {
        setMenuOpen(false, true);
        navHomeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setMenuOpen]);

  // Dismiss expanded mega-menu on outside click.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!openRef.current) return;
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMenuOpen(false, true);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [setMenuOpen]);

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      data-nav-theme={navTheme}
      className={cn(
        "fixed bottom-[var(--nav-bottom-offset)] left-1/2 z-50 -translate-x-1/2",
        "h-[var(--nav-collapsed-height)] w-[min(var(--nav-max-width),92vw)] overflow-hidden rounded-[var(--radius-lg)] border backdrop-blur-xl",
        "border-[var(--nav-border)] bg-[var(--nav-bg)] shadow-[var(--nav-shadow)]",
        "transition-[background-color,border-color,box-shadow] duration-[var(--duration-base)] ease-[var(--ease-editorial)]",
        className,
      )}
    >
      {/* Expanded mega-menu, fills the space above the bottom row */}
      <div
        id="archive-mega-menu"
        ref={navTopRef}
        aria-hidden={!isOpen}
        className="absolute inset-x-0 top-0 bottom-[60px] hidden p-2.5"
      >
        <div className="grid h-full w-full grid-cols-2 gap-x-4 gap-y-5 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--nav-panel-border)] bg-[var(--nav-panel-bg)] p-4 sm:flex sm:gap-0 sm:p-5">
          {columns.map((col, ci) => (
            <div
              key={col.title}
              className={cn(
                "flex flex-1 flex-col gap-0.5",
                ci > 0 &&
                  "sm:border-l sm:border-dashed sm:border-[var(--nav-divider)] sm:pl-5",
              )}
            >
              <div className="mb-2 flex items-center gap-2 sm:mb-3">
                <span
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 rounded-full bg-[var(--nav-fg)]"
                />
                <p className="font-mono text-[length:var(--text-micro)] uppercase tracking-[var(--tracking-wide)] text-[var(--nav-fg-muted)]">
                  {col.title}
                </p>
              </div>
              {col.links.map((link) => {
                const isExternal = /^https?:\/\//.test(link.href) || link.href.endsWith(".pdf");
                return (
                  <a
                    key={`${col.title}-${link.label}`}
                    href={link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false, true)}
                    className="block rounded-[var(--radius-sm)] py-1.5 text-sm text-[var(--nav-fg)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--nav-fg-muted)] sm:py-2"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Collapsed bottom row: More button + inline items */}
      <div className="absolute inset-x-0 bottom-0 flex h-[60px] gap-1.5 p-2.5">
        <button
          ref={navHomeRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls="archive-mega-menu"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={toggle}
          className={cn(
            "flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 rounded-[var(--radius-md)] border px-3.5 text-xs sm:px-5 sm:text-sm",
            "border-[var(--nav-chip-border)] bg-[var(--nav-chip-bg)] text-[var(--nav-fg)]",
            "transition-colors duration-[var(--duration-fast)] hover:border-[var(--nav-chip-border-hover)] hover:bg-[var(--nav-chip-bg-hover)]",
            isOpen &&
              "border-[var(--nav-chip-border-hover)] bg-[var(--nav-chip-bg-hover)]",
          )}
        >
          {isOpen ? (
            <X weight="light" className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <List
              weight="light"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            />
          )}
          <span>{isOpen ? "Close" : moreLabel}</span>
        </button>

        <div
          ref={navItemsRef}
          className="flex min-w-0 flex-[4] items-center gap-1 sm:gap-1.5"
        >
          {items.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={cn(
                "flex h-full min-w-0 flex-1 items-center justify-center rounded-[var(--radius-md)] border px-1.5 text-center text-xs sm:px-2 sm:text-sm",
                "border-[var(--nav-chip-border)] text-[var(--nav-fg-muted)]",
                "transition-colors duration-[var(--duration-fast)] hover:border-[var(--nav-chip-border-hover)] hover:text-[var(--nav-fg-hover)]",
              )}
            >
              <span className="truncate">{item.label}</span>
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default AwwwardsNav;
