"use client";

import { useState } from "react";
import { SkillsGrid } from "@/components/experience/SkillsGrid";
import { TimelineItem } from "@/components/experience/TimelineItem";
import { cn } from "@/lib/cn";
import type { ExperienceEntry } from "@/data/experience";
import type { SkillCategory } from "@/data/skills";

type Tab = "experience" | "education" | "skills";

interface ExperienceTabsProps {
  experienceEntries: ExperienceEntry[];
  educationEntries: ExperienceEntry[];
  skills: SkillCategory[];
}

const tabs: { id: Tab; label: string }[] = [
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
];

export function ExperienceTabs({
  experienceEntries,
  educationEntries,
  skills,
}: ExperienceTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("experience");
  const activeEntries =
    activeTab === "experience" ? experienceEntries : educationEntries;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Experience sections"
        className="flex items-center gap-10"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={selected ? `tabpanel-${tab.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "focus-visible:outline-accent px-3 py-1.5 text-base font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2",
                selected
                  ? "bg-accent/8 text-accent-strong"
                  : "text-foreground/70 hover:bg-accent/10 hover:text-accent-strong",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`tabpanel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="mt-6"
      >
        {activeTab === "skills" ? (
          <SkillsGrid categories={skills} />
        ) : (
          activeEntries.map((entry) => (
            <TimelineItem key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  );
}
