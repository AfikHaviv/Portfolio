import type { Metadata } from "next";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { Section } from "@/components/ui/Section";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "A selection of things I've built.",
};

export default function ProjectsPage() {
  return (
    <>
      <Section
        eyebrow="Projects"
        title="My Projects"
        description="A grid of my work, with stack tags and links to the source."
        className="md:-translate-x-12"
      />
      {/* Independently-widthed sibling, not a Section child: the heading stays at
          the site-standard max-w-3xl while the grid/panel area below it uses a
          wider container. Section's className is plain string-concatenated via
          cn(), so overriding its max-width from here isn't safe — a second,
          conflicting max-w-* utility would just leave the winner up to
          Tailwind's internal generation order, not source order. */}
      <div className="mx-auto w-full max-w-6xl px-6 pb-16 sm:pb-20">
        <ProjectGrid projects={projects} />
      </div>
    </>
  );
}
