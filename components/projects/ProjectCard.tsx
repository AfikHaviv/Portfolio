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
      id={`project-${project.id}`}
      role="button"
      tabIndex={0}
      aria-expanded={selected}
      onClick={() => onSelect(project.id)}
      onKeyDown={handleKeyDown}
      className={cn(
        "blueprint interactive focus-visible:outline-accent cursor-pointer p-7 outline-none active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2",
        selected && "is-selected",
      )}
    >
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
      <p className="text-accent-strong font-heading text-base font-semibold tracking-wide">
        {num}
      </p>
      <h3 className="font-heading text-foreground mt-3 text-2xl font-semibold tracking-tight uppercase">
        {project.name}
      </h3>
      <p className="text-foreground/80 mt-3 text-base">{project.blurb}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </div>
      <p className="text-accent-strong font-heading mt-5 text-sm font-semibold tracking-wide uppercase">
        {selected ? "Sheet open →" : "Open case study →"}
      </p>
    </div>
  );
}
