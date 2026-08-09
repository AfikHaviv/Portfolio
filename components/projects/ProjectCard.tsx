import type { KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";

interface ProjectCardProps {
  project: Project;
  num: string;
  selected: boolean;
  // Rendered when this card sits next to its open panel in the wide-layout
  // split (see ProjectGrid) — smaller, blurb/tags dropped since the panel
  // right next to it already covers that content.
  compact?: boolean;
  onSelect: (id: string) => void;
}

export function ProjectCard({
  project,
  num,
  selected,
  compact = false,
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
        "blueprint focus-visible:outline-accent cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2",
        compact ? "sheet-in p-4" : "p-7",
        selected && "is-selected",
      )}
    >
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
      <p
        className={cn(
          "text-accent-strong font-heading font-semibold tracking-wide",
          compact ? "text-sm" : "text-base",
        )}
      >
        {num}
      </p>
      <h3
        className={cn(
          "font-heading text-foreground mt-3 font-semibold tracking-tight uppercase",
          compact ? "text-lg" : "text-2xl",
        )}
      >
        {project.name}
      </h3>
      {!compact && (
        <>
          <p className="text-foreground/80 mt-3 text-base">{project.blurb}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        </>
      )}
      <p
        className={cn(
          "text-accent-strong font-heading font-semibold tracking-wide uppercase",
          compact ? "mt-3 text-xs" : "mt-5 text-sm",
        )}
      >
        {selected ? "Sheet open →" : "Open case study →"}
      </p>
    </div>
  );
}
