"use client";

import { useEffect, useState } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectPanel } from "@/components/projects/ProjectPanel";
import { cn } from "@/lib/cn";
import type { Project } from "@/data/projects";

interface ProjectGridProps {
  projects: Project[];
}

// Matches the grid's own `max-[780px]:grid-cols-2` breakpoint — "wide" is
// exactly the width where the grid sits at its full 3 columns, the only
// width with room to put a compact card and its panel on the same row.
const WIDE_QUERY = "(min-width: 781px)";
const GRID_COLS =
  "grid-cols-3 max-[780px]:grid-cols-2 max-[520px]:grid-cols-1";

export function ProjectGrid({ projects }: ProjectGridProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Lazy initializer, not a value set inside an effect: `selectedProject` is
  // always null on first render regardless (nothing is selected yet), so
  // there's no server/client output mismatch to worry about here — this
  // only starts to matter after a user clicks a card, well after hydration.
  const [isWideLayout, setIsWideLayout] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(WIDE_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    function handleChange(e: MediaQueryListEvent) {
      setIsWideLayout(e.matches);
    }
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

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

  // Wide layout with a project open: split the grid around the selected
  // card instead of appending the panel below everything. Projects before
  // it keep their own grid above; projects after it keep their own grid
  // below; the selected card goes compact and sits beside its panel.
  if (selectedProject && isWideLayout) {
    const before = projects.slice(0, selectedIndex);
    const after = projects.slice(selectedIndex + 1);

    return (
      <div className="flex flex-col gap-8">
        {before.length > 0 && (
          <div className={cn("sheet-in grid w-full gap-6", GRID_COLS)}>
            {before.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                num={String(index + 1).padStart(2, "0")}
                selected={false}
                onSelect={handleSelect}
              />
            ))}
          </div>
        )}

        <div className={cn("grid w-full items-start gap-6", GRID_COLS)}>
          <ProjectCard
            project={selectedProject}
            num={String(selectedIndex + 1).padStart(2, "0")}
            selected
            compact
            onSelect={handleSelect}
          />
          <div className="col-span-2 min-w-0">
            <ProjectPanel
              key={selectedProject.id}
              project={selectedProject}
              num={String(selectedIndex + 1).padStart(2, "0")}
              total={String(projects.length).padStart(2, "0")}
              onClose={handleClose}
            />
          </div>
        </div>

        {after.length > 0 && (
          <div className={cn("sheet-in grid w-full gap-6", GRID_COLS)}>
            {after.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                num={String(selectedIndex + index + 2).padStart(2, "0")}
                selected={false}
                onSelect={handleSelect}
              />
            ))}
          </div>
        )}
      </div>
    );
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
