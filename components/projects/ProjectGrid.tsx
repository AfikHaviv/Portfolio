"use client";

import { ProjectCard } from "@/components/projects/ProjectCard";
import type { Project } from "@/data/projects";

interface ProjectGridProps {
  projects: Project[];
}

export function ProjectGrid({ projects }: ProjectGridProps) {
  return (
    <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
      {projects.map((project, index) => (
        <ProjectCard
          key={project.id}
          project={project}
          num={String(index + 1).padStart(2, "0")}
          // Case-study panel (and the selection state it reads) lands in a
          // later task — selecting a card doesn't render anything yet.
          onSelect={() => {}}
        />
      ))}
    </div>
  );
}
