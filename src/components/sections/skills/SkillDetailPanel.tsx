"use client";

import { ArrowUpRight, X } from "lucide-react";
import { getClusterConfig, type SkillClusterId } from "./skills.config";
import {
  getClusterById,
  SKILL_NODES,
  type SkillNodeItem,
} from "./skills.data";
import { cn } from "@/lib/utils";

interface SkillDetailPanelProps {
  activeCluster: SkillClusterId;
  selectedSkill: SkillNodeItem;
  onSelectSkill: (skill: SkillNodeItem) => void;
  onSelectRelated: (techName: string) => void;
  onClose?: () => void;
}

export function SkillDetailPanel({
  activeCluster,
  selectedSkill,
  onSelectSkill,
  onSelectRelated,
  onClose,
}: SkillDetailPanelProps) {
  const cluster = getClusterById(activeCluster);
  const config = getClusterConfig(activeCluster);
  const clusterSkills = SKILL_NODES.filter((n) => n.cluster === activeCluster);

  return (
    <aside
      aria-live="polite"
      aria-label="Selected technology details"
      className="relative flex flex-col justify-between gap-6 rounded-xl border bg-[#0b0e14]/90 p-6 text-[#E8EDF5] sm:p-7"
      style={{
        borderColor: config.accentBorder,
      }}
    >
      {/* Top cluster header & description */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EDF5]/10 pb-3 font-mono text-[12px]">
          <span style={{ color: config.accentHex }}>
            {cluster.index} / {cluster.title}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-[#8793A5]">
              {selectedSkill.level.charAt(0) +
                selectedSkill.level.slice(1).toLowerCase()}
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close skill details"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#E8EDF5]/16 text-[#9aa5b8] transition-colors hover:border-[#E8EDF5]/45 hover:text-[#E8EDF5]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] font-normal leading-tight tracking-[-0.02em] text-[#E8EDF5]">
            {selectedSkill.name}
          </h3>
          <p className="mt-2 text-[14px] leading-[1.6] text-[#9aa5b8]">
            {selectedSkill.description}
          </p>
        </div>

        {/* Selectable chips for every technology in the active cluster */}
        <div className="pt-1">
          <p className="text-[12px] font-medium text-[#8793A5]">
            {cluster.shortLabel} technologies
          </p>
          <div
            role="group"
            aria-label={`${cluster.title} technologies`}
            className="mt-2 flex flex-wrap gap-2"
          >
            {clusterSkills.map((skill) => {
              const isSelected = skill.id === selectedSkill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectSkill(skill)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-3 py-1 text-[12px] transition-colors duration-150",
                    isSelected
                      ? "bg-[#E8EDF5]/10 text-[#E8EDF5]"
                      : "border-[#E8EDF5]/12 text-[#8793A5] hover:border-[#E8EDF5]/30 hover:text-[#E8EDF5]",
                  )}
                  style={
                    isSelected
                      ? {
                          borderColor: config.accentHex,
                          color: config.accentHex,
                          backgroundColor: config.accentSoft,
                        }
                      : undefined
                  }
                >
                  {skill.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom verified project references + connected technologies */}
      <div className="flex flex-col gap-4 border-t border-[#E8EDF5]/10 pt-4">
        <div>
          <p className="text-[12px] font-medium text-[#8793A5]">
            Practical application
          </p>
          {selectedSkill.projects.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {selectedSkill.projects.map((proj) => (
                <li key={proj.id}>
                  <a
                    href={proj.href}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8EDF5]/16 px-3 py-1 text-[12px] text-[#E8EDF5] transition-colors hover:border-[#60a5fa] hover:text-[#60a5fa]"
                  >
                    <span>{proj.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1.5 text-[13px] leading-[1.55] text-[#8793A5]">
              {cluster.summary}
            </p>
          )}
        </div>

        {selectedSkill.related.length > 0 && (
          <div>
            <p className="text-[12px] font-medium text-[#8793A5]">
              Connected technologies
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
              {selectedSkill.related.map((relName) => (
                <button
                  key={relName}
                  type="button"
                  onClick={() => onSelectRelated(relName)}
                  className="cursor-pointer border-b border-[#E8EDF5]/20 pb-0.5 text-[12px] text-[#9aa5b8] transition-colors hover:border-[#60a5fa] hover:text-[#E8EDF5]"
                >
                  {relName}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
