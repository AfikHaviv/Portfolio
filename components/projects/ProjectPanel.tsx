"use client";

import { Fragment, useEffect, useRef } from "react";
import { CloseIcon } from "@/components/icons/Close";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";

interface ProjectPanelProps {
  project: Project;
  onClose: () => void;
}

export function ProjectPanel({ project, onClose }: ProjectPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // The panel is the last DOM sibling after all 8 cards — Tab order follows
  // DOM order, not visual/CSS position, so opening an early card would still
  // put "Open on GitHub"/"Close" many Tab presses away even though the panel
  // now sits visually right next to the grid. Move focus into it on
  // open/swap (this effect re-runs every mount, since ProjectGrid keys this
  // component by project id) so it's immediately reachable regardless of
  // which card opened it.
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={`${project.name} details`}
      tabIndex={-1}
      className="blueprint sheet-in relative w-[520px] shrink-0 p-6 outline-none max-[1080px]:w-full"
    >
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />

      <button
        type="button"
        onClick={onClose}
        aria-label="Close project details"
        className="text-foreground/60 hover:text-foreground focus-visible:outline-accent absolute top-4 right-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <CloseIcon className="h-5 w-5" />
        <span className="sr-only">Close ×</span>
      </button>

      <h3 className="font-heading text-foreground text-xl font-semibold tracking-tight uppercase">
        {project.name}
      </h3>
      <p className="text-foreground/80 mt-3 text-sm">{project.summary}</p>

      <p className="text-accent-strong font-heading mt-6 text-xs font-semibold tracking-wide uppercase">
        Notes
      </p>
      <ol className="text-foreground/80 mt-2 list-inside list-decimal space-y-2 text-sm">
        {project.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ol>

      <Button href={project.repo} variant="secondary" className="mt-6">
        Open on GitHub →
      </Button>

      <p className="text-accent-strong font-heading mt-8 text-xs font-semibold tracking-wide uppercase">
        Stack
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {project.stack.map((tech) => (
          <Tag key={tech}>{tech}</Tag>
        ))}
      </div>

      <p className="text-accent-strong font-heading mt-6 text-xs font-semibold tracking-wide uppercase">
        Register
      </p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {project.facts.map((fact) => (
          <Fragment key={fact.k}>
            <dt className="text-foreground/70 font-heading tracking-wide uppercase">
              {fact.k}
            </dt>
            <dd className="text-foreground">{fact.v}</dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}
