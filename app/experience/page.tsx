import type { Metadata } from "next";
import { ExperienceTabs } from "@/components/experience/ExperienceTabs";
import { RecordTable } from "@/components/experience/RecordTable";
import { Section } from "@/components/ui/Section";
import { experience } from "@/data/experience";
import { skills } from "@/data/skills";

export const metadata: Metadata = {
  title: "Experience",
  description: "My work history, education, skills, and a downloadable resume.",
};

export default function ExperiencePage() {
  const experienceEntries = experience.filter(
    (entry) => entry.type !== "education",
  );
  const educationEntries = experience.filter(
    (entry) => entry.type === "education",
  );

  return (
    <>
      <Section
        eyebrow="Experience"
        title="My Experience"
        description="Work history, education, skills, and a downloadable resume."
        className="md:-translate-x-12"
      />
      <div className="mx-auto -mt-12 w-full max-w-6xl px-6 pb-16 sm:-mt-14 sm:pb-20">
        <RecordTable />
        <div className="mt-10">
          <ExperienceTabs
            experienceEntries={experienceEntries}
            educationEntries={educationEntries}
            skills={skills}
          />
        </div>
      </div>
    </>
  );
}
