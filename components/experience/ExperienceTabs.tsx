"use client";

import { useLayoutEffect, useRef, useState } from "react";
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

  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  // Null until the first measurement — keeps SSR/first-paint markup free of
  // the indicator so there's nothing to mismatch on hydration; it appears
  // once useLayoutEffect measures the active button, before the browser paints.
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);

  useLayoutEffect(() => {
    function measure() {
      const el = tabRefs.current[activeTab];
      if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeTab]);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Experience sections"
        className="relative flex items-center gap-10"
      >
        {indicator && (
          <span
            aria-hidden="true"
            className="bg-accent/8 absolute inset-y-0 -z-10 transition-[transform,width] duration-300 ease-spring motion-reduce:transition-none"
            style={{
              width: indicator.width,
              transform: `translateX(${indicator.left}px)`,
            }}
          />
        )}
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={selected ? `tabpanel-${tab.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "focus-visible:outline-accent px-3 py-1.5 text-base font-medium transition-colors outline-none active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2",
                selected
                  ? "text-accent-strong"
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
