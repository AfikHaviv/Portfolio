"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";

interface ProjectPanelProps {
  project: Project;
  num: string;
  total: string;
  onClose: () => void;
}

export function ProjectPanel({ project, num, total, onClose }: ProjectPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // The panel sits below the full grid — opening an early card would still
  // put "Open on GitHub"/"Close" many Tab presses away without this. Move
  // focus into it on open/swap (this effect re-runs every mount, since
  // ProjectGrid keys this component by project id) so it's immediately
  // reachable regardless of which card opened it. `preventScroll` stops the
  // browser's own instant scroll-on-focus from fighting the smooth
  // scrollIntoView right after it (behavior is intentionally omitted here —
  // it defers to the `scroll-behavior` set in globals.css, which is smooth
  // by default and drops to instant under prefers-reduced-motion).
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={`${project.name} details`}
      tabIndex={-1}
      className="blueprint sheet-in relative w-full scroll-mt-24 p-6 outline-none"
    >
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <h3 className="font-heading text-foreground text-xl font-semibold tracking-tight uppercase">
          {project.name}
        </h3>
        <div className="flex shrink-0 items-center gap-4">
          <p className="text-foreground/60 font-heading text-xs font-semibold tracking-wide uppercase">
            Sheet {num} of {total}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="text-foreground/60 hover:text-foreground focus-visible:outline-accent font-heading text-xs font-semibold tracking-wide uppercase outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Close ×
          </button>
        </div>
      </div>

      <div className="border-divider mt-4 border-t" />

      <div className="mt-6 grid grid-cols-2 gap-x-10 gap-y-8 max-[620px]:grid-cols-1">
        <div>
          <p className="text-foreground/80 text-sm">{project.summary}</p>

          <p className="text-accent-strong font-heading mt-6 text-xs font-semibold tracking-wide uppercase">
            Notes
          </p>
          <div className="mt-2 text-sm">
            {project.notes.map((note, index) => (
              <div
                key={note}
                className="border-divider grid grid-cols-[2.5rem_1fr] gap-4 border-b py-3"
              >
                <span className="text-accent-strong font-heading font-bold">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-foreground/80">{note}</p>
              </div>
            ))}
          </div>

          <Button href={project.repo} variant="primary" className="mt-6">
            Open on GitHub →
          </Button>
        </div>

        <div>
          <p className="text-accent-strong font-heading text-xs font-semibold tracking-wide uppercase">
            Stack
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <Tag key={tech} variant="accent">
                {tech}
              </Tag>
            ))}
          </div>

          <p className="text-accent-strong font-heading mt-6 text-xs font-semibold tracking-wide uppercase">
            Register
          </p>
          <dl className="mt-2 text-sm">
            {project.facts.map((fact) => (
              <div
                key={fact.k}
                className="border-divider grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-b py-2"
              >
                <dt className="text-foreground/70 font-heading tracking-wide uppercase">
                  {fact.k}
                </dt>
                <dd className="text-foreground">{fact.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
