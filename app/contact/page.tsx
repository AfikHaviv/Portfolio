import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { ContactLinks } from "@/components/contact/ContactLinks";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch by email or find me on GitHub and LinkedIn.",
};

export default function ContactPage() {
  return (
    <Section
      eyebrow="Contact"
      title="Get in Touch"
      description="Reach out directly, or send a message below."
    >
      <ContactLinks />
      <div className="mt-12">
        <ContactForm />
      </div>
    </Section>
  );
}
