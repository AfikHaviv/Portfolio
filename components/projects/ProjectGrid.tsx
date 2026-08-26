"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectPanel } from "@/components/projects/ProjectPanel";
import { cn } from "@/lib/cn";
import type { Project } from "@/data/projects";

interface ProjectGridProps {
  projects: Project[];
}

const GRID_COLS =
  "grid-cols-3 max-[780px]:grid-cols-2 max-[520px]:grid-cols-1";

export function ProjectGrid({ projects }: ProjectGridProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedIndex = projects.findIndex((p) => p.id === selectedId);
  const selectedProject = selectedIndex === -1 ? null : projects[selectedIndex];

  // Restores keyboard focus to the trigger card on close — the WAI-ARIA
  // dialog pattern's expected behavior, and reused for every dismiss path
  // (Close button, outside click, Escape) since they all funnel through
  // ProjectPanel's onClose prop into handleClose below.
  function focusCard(id: string) {
    document.getElementById(`project-${id}`)?.focus();
  }

  function handleSelect(id: string) {
    setSelectedId((current) => {
      if (current === id) {
        focusCard(id);
        return null;
      }
      return id;
    });
  }

  function handleClose() {
    if (selectedId) focusCard(selectedId);
    setSelectedId(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className={cn("grid w-full gap-6", GRID_COLS)}>
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            num={String(index + 1).padStart(2, "0")}
            selected={project.id === selectedId}
            onSelect={handleSelect}
          />
        ))}
      </div>
      {selectedProject && (
        <ProjectPanel
          key={selectedProject.id}
          project={selectedProject}
          num={String(selectedIndex + 1).padStart(2, "0")}
          total={String(projects.length).padStart(2, "0")}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
