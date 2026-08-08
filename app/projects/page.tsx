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
    <Section
      eyebrow="Projects"
      title="Projects"
      description="A grid of my work, with stack tags and links to the source."
    >
      <ProjectGrid projects={projects} />
    </Section>
  );
}
