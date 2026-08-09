"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectPanel } from "@/components/projects/ProjectPanel";
import { cn } from "@/lib/cn";
import type { Project } from "@/data/projects";

interface ProjectGridProps {
  projects: Project[];
}

export function ProjectGrid({ projects }: ProjectGridProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedIndex = projects.findIndex((p) => p.id === selectedId);
  const selectedProject = selectedIndex === -1 ? null : projects[selectedIndex];

  function scrollToCard(id: string) {
    document
      .getElementById(`project-${id}`)
      ?.scrollIntoView({ block: "center" });
  }

  function handleSelect(id: string) {
    setSelectedId((current) => {
      if (current === id) {
        scrollToCard(id);
        return null;
      }
      return id;
    });
  }

  function handleClose() {
    if (selectedId) scrollToCard(selectedId);
    setSelectedId(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        className={cn(
          "grid w-full gap-6",
          "grid-cols-3 max-[780px]:grid-cols-2 max-[520px]:grid-cols-1",
        )}
      >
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
