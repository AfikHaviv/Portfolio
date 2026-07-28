import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "About",
  description: "A bit about my background, and my skills & tools.",
};

export default function AboutPage() {
  return (
    <Section
      eyebrow="About"
      title="About Me"
      description="Full bio and a complete skills & tools inventory are on their way."
    >
      <p className="text-zinc-600 dark:text-zinc-400">
        This page will hold a full bio and my complete skills &amp; tools
        inventory, grouped by category. Content is coming soon.
      </p>
    </Section>
  );
}
