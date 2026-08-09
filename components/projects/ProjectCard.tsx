import type { KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";

interface ProjectCardProps {
  project: Project;
  num: string;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function ProjectCard({
  project,
  num,
  selected,
  onSelect,
}: ProjectCardProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(project.id);
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={selected}
      onClick={() => onSelect(project.id)}
      onKeyDown={handleKeyDown}
      className={cn(
        "blueprint focus-visible:outline-accent cursor-pointer p-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2",
        selected && "is-selected",
      )}
    >
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
      <p className="text-accent-strong font-heading text-sm font-semibold tracking-wide">
        {num}
      </p>
      <h3 className="font-heading text-foreground mt-2 text-lg font-semibold tracking-tight uppercase">
        {project.name}
      </h3>
      <p className="text-foreground/80 mt-2 text-sm">{project.blurb}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>
    </div>
  );
}
