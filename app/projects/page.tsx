import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Projects",
  description: "A selection of things I've built.",
};

export default function ProjectsPage() {
  return (
    <Section
      eyebrow="Projects"
      title="Projects"
      description="A grid of my work, with stack tags and live/repo links, is coming soon."
    >
      <p className="text-zinc-600 dark:text-zinc-400">
        Project cards are on their way — check back soon.
      </p>
    </Section>
  );
}
