"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Container } from "@/components/shared/Container";
import { gsap, useGSAP } from "@/lib/gsap";
import { type SkillClusterId } from "./skills.config";
import { SKILL_NODES, type SkillNodeItem } from "./skills.data";
import { SkillDetailPanel } from "./SkillDetailPanel";
import { SkillsIntro } from "./SkillsIntro";
import { SkillsParticleNetwork } from "./SkillsParticleNetwork";

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const introWrapRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const assembleRef = useRef(0);
  const convergeRef = useRef(0);

  const [activeCluster, setActiveCluster] = useState<SkillClusterId | null>(
    null,
  );
  const [hoveredCluster, setHoveredCluster] = useState<SkillClusterId | null>(
    null,
  );
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const selectedSkill: SkillNodeItem | null = useMemo(() => {
    if (!activeCluster) return null;
    const direct = SKILL_NODES.find((s) => s.id === selectedSkillId);
    if (direct && direct.cluster === activeCluster) return direct;
    return SKILL_NODES.find((s) => s.cluster === activeCluster) ?? null;
  }, [activeCluster, selectedSkillId]);

  const handleClose = () => {
    setActiveCluster(null);
    setSelectedSkillId(null);
  };

  useEffect(() => {
    if (!activeCluster) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCluster]);

  const handleSelectCluster = (id: SkillClusterId) => {
    setActiveCluster(id);
    const first = SKILL_NODES.find((n) => n.cluster === id);
    if (first) setSelectedSkillId(first.id);
  };

  const handleSelectSkill = (skill: SkillNodeItem) => {
    setActiveCluster(skill.cluster);
    setSelectedSkillId(skill.id);
  };

  const handleSelectRelated = (techName: string) => {
    const found = SKILL_NODES.find(
      (n) => n.name.toLowerCase() === techName.toLowerCase(),
    );
    if (!found) return;
    setActiveCluster(found.cluster);
    setSelectedSkillId(found.id);
  };

  // Subtle scroll-driven convergence glow leading calmly into Featured Projects (#work)
  // (no second hyperspace tunnel — that stays exclusive to Journey)
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entry handoff: particles flowing out of the disassembled About portrait
        // gather inward to assemble the Skills constellation & reveal labels
        const assembleTween = gsap.to(assembleRef, {
          current: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 95%",
            end: "top 10%",
            scrub: 0.28,
            onUpdate: (self) => {
              const p = self.progress;
              assembleRef.current = p;
              const uiT = Math.min(1, Math.max(0, (p - 0.46) / 0.48));
              const uiEase = uiT * uiT * (3 - 2 * uiT);
              if (overlayRef.current) {
                overlayRef.current.style.opacity = uiEase.toFixed(3);
                overlayRef.current.style.transform = `translate3d(0, ${((1 - uiEase) * 14).toFixed(1)}px, 0)`;
              }
              if (introWrapRef.current) {
                introWrapRef.current.style.opacity = uiEase.toFixed(3);
                introWrapRef.current.style.transform = `translate3d(0, ${((1 - uiEase) * 18).toFixed(1)}px, 0)`;
              }
            },
          },
        });

        const trigger = gsap.to(convergeRef, {
          current: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "bottom 92%",
            end: "bottom 12%",
            scrub: 0.4,
            onUpdate: (self) => {
              convergeRef.current = self.progress;
            },
          },
        });

        return () => {
          assembleTween.scrollTrigger?.kill();
          assembleTween.kill();
          trigger.scrollTrigger?.kill();
          trigger.kill();
        };
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const sectionSnap = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 65%",
            end: "bottom 35%",
            snap: {
              snapTo: 0.5,
              duration: { min: 0.25, max: 0.5 },
              delay: 0.14,
              ease: "power2.out",
            },
          },
        });

        return () => {
          sectionSnap.scrollTrigger?.kill();
          sectionSnap.kill();
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        assembleRef.current = 1;
        if (overlayRef.current) overlayRef.current.style.opacity = "1";
        if (introWrapRef.current) introWrapRef.current.style.opacity = "1";
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="toolbox"
      data-theme="dark"
      aria-labelledby="toolbox-heading"
      className="theme-dark relative h-svh min-h-[600px] w-full overflow-hidden bg-[#070709] text-[#E8EDF5]"
    >
      {/* Full-viewport interactive particle universe */}
      <SkillsParticleNetwork
        activeCluster={activeCluster}
        selectedSkillId={selectedSkillId}
        hoveredCluster={hoveredCluster}
        assembleRef={assembleRef}
        convergeRef={convergeRef}
        overlayRef={overlayRef}
        onHoverCluster={setHoveredCluster}
        onSelectCluster={handleSelectCluster}
        onSelectSkill={handleSelectSkill}
      />

      {/* Floating editorial heading */}
      <div
        ref={introWrapRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 pt-8 will-change-[opacity,transform] sm:pt-10 lg:pt-12"
        style={{ opacity: 0 }}
      >
        <Container>
          <SkillsIntro />
        </Container>
      </div>

      {/* On-demand detail card revealed only when a cluster or skill is selected */}
      {activeCluster && selectedSkill && (
        <div className="absolute inset-x-4 bottom-6 z-30 max-h-[68svh] overflow-y-auto sm:inset-x-auto sm:right-6 sm:top-24 sm:bottom-auto sm:w-[390px] sm:max-h-[calc(100svh-8rem)] lg:right-10">
          <SkillDetailPanel
            activeCluster={activeCluster}
            selectedSkill={selectedSkill}
            onSelectSkill={handleSelectSkill}
            onSelectRelated={handleSelectRelated}
            onClose={handleClose}
          />
        </div>
      )}
    </section>
  );
}
