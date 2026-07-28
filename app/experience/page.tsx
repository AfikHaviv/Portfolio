import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Experience",
  description: "My work history, education, and a downloadable resume.",
};

export default function ExperiencePage() {
  return (
    <Section
      eyebrow="Experience"
      title="Experience"
      description="A work & education timeline, plus a downloadable resume, is coming soon."
    >
      <p className="text-zinc-600 dark:text-zinc-400">
        The full timeline and resume download are on their way.
      </p>
    </Section>
  );
}
