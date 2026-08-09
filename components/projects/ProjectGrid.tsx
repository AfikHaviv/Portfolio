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
  const selectedProject = projects.find((p) => p.id === selectedId) ?? null;

  function handleSelect(id: string) {
    setSelectedId((current) => (current === id ? null : id));
  }

  return (
    <div className="flex flex-row items-start gap-8 max-[1080px]:flex-col">
      <div
        className={cn(
          "grid w-full flex-1 gap-6",
          selectedProject ? "grid-cols-2" : "grid-cols-4",
          "max-[1080px]:grid-cols-3 max-[780px]:grid-cols-2 max-[520px]:grid-cols-1",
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
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
