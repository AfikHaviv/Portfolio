import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch by email or find me on GitHub and LinkedIn.",
};

export default function ContactPage() {
  return (
    <Section
      eyebrow="Contact"
      title="Get in Touch"
      description="A contact form is coming soon — for now, reach out directly."
    >
      <a
        href={`mailto:${siteConfig.email}`}
        className="font-medium text-blue-600 hover:underline dark:text-blue-400"
      >
        {siteConfig.email}
      </a>
    </Section>
  );
}
