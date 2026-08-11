import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ExperiencePage from "./page";
import { experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import { siteConfig } from "@/lib/site-config";

describe("ExperiencePage", () => {
  describe("Record table", () => {
    it("renders the 'My Record' title with no sheet/badge metadata", () => {
      render(<ExperiencePage />);
      expect(screen.getByText("My Record")).toBeInTheDocument();
      expect(screen.queryByText(/sheet/i)).not.toBeInTheDocument();
    });

    it("renders the column headers", () => {
      render(<ExperiencePage />);
      expect(screen.getByText("No.")).toBeInTheDocument();
      expect(screen.getByText("Property")).toBeInTheDocument();
      expect(screen.getByText("Value")).toBeInTheDocument();
      expect(screen.getByText("Remark")).toBeInTheDocument();
    });

    it("renders all 4 rows with their property/value/remark", () => {
      render(<ExperiencePage />);
      expect(screen.getByText("Degree")).toBeInTheDocument();
      expect(screen.getByText("B.Sc. CS")).toBeInTheDocument();
      expect(
        screen.getByText("Holon Institute of Technology, 2023–2026"),
      ).toBeInTheDocument();

      expect(screen.getByText("Final GPA")).toBeInTheDocument();
      expect(screen.getByText("96")).toBeInTheDocument();
      expect(
        screen.getByText("2 Times Dean's List, Top 5% of class"),
      ).toBeInTheDocument();

      expect(screen.getByText("Key Perfect-Score Courses")).toBeInTheDocument();
      expect(
        screen.getByText(
          "Algorithms, Operating Systems, Machine Learning, Database Systems",
        ),
      ).toBeInTheDocument();

      expect(screen.getByText("Completed Projects")).toBeInTheDocument();
    });

    it("derives the Completed Projects value from the real projects array, not a literal number", () => {
      render(<ExperiencePage />);
      expect(screen.getByText(String(projects.length))).toBeInTheDocument();
    });

    it("highlights a row on hover", () => {
      render(<ExperiencePage />);
      const row = screen.getByText("Degree").closest("[data-record-row]");
      expect(row?.className).toContain("hover:bg-foreground/5");
    });

    it("renders the closing language-proficiency note", () => {
      render(<ExperiencePage />);
      expect(
        screen.getByText(/hebrew.*native.*english.*highly proficient/i),
      ).toBeInTheDocument();
    });

    it("numbers the rows 01 through 04", () => {
      render(<ExperiencePage />);
      for (const num of ["01", "02", "03", "04"]) {
        expect(screen.getByText(num)).toBeInTheDocument();
      }
    });

    it("renders a résumé download link next to the title", () => {
      render(<ExperiencePage />);
      const link = screen.getByRole("link", { name: /resume/i });
      expect(link).toHaveAttribute("href", "/resume.pdf");
    });
  });

  it("has no leftover 'coming soon' placeholder copy", () => {
    render(<ExperiencePage />);
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/on their way/i)).not.toBeInTheDocument();
  });

  it("never exposes the private contact-form inbox address", () => {
    render(<ExperiencePage />);
    expect(screen.queryByText(siteConfig.contactEmail)).not.toBeInTheDocument();
  });

  describe("Experience/Education/Skills tabs", () => {
    function getTab(name: string | RegExp) {
      return screen.getByRole("tab", { name });
    }

    it("defaults to the Experience tab, showing only non-education entries", () => {
      render(<ExperiencePage />);
      expect(getTab("Experience")).toHaveAttribute("aria-selected", "true");
      expect(getTab("Education")).toHaveAttribute("aria-selected", "false");
      expect(getTab("Skills")).toHaveAttribute("aria-selected", "false");

      const nonEducation = experience.filter((e) => e.type !== "education");
      for (const entry of nonEducation) {
        expect(screen.getByText(entry.role)).toBeInTheDocument();
        expect(screen.getByText(entry.organization)).toBeInTheDocument();
      }
      const education = experience.find((e) => e.type === "education");
      expect(screen.queryByText(education!.role)).not.toBeInTheDocument();
    });

    it("shows every highlight bullet and the formatted date range for each non-education entry", () => {
      render(<ExperiencePage />);
      expect(screen.getByText("2021 — Present")).toBeInTheDocument();
      expect(screen.getByText("2018 — 2021")).toBeInTheDocument();

      const nonEducation = experience.filter((e) => e.type !== "education");
      for (const entry of nonEducation) {
        for (const highlight of entry.highlights) {
          expect(screen.getByText(highlight)).toBeInTheDocument();
        }
      }
    });

    it("labels the military entry distinctly from the work entry", () => {
      render(<ExperiencePage />);
      expect(screen.getByText("Employment")).toBeInTheDocument();
      expect(screen.getByText("Military Service")).toBeInTheDocument();
    });

    it("shows only the education entry (no skills) on the Education tab", () => {
      render(<ExperiencePage />);
      const educationTab = getTab("Education");

      fireEvent.click(educationTab);

      expect(educationTab).toHaveAttribute("aria-selected", "true");
      expect(getTab("Experience")).toHaveAttribute("aria-selected", "false");
      expect(getTab("Skills")).toHaveAttribute("aria-selected", "false");
      const education = experience.find((e) => e.type === "education")!;
      expect(screen.getByText(education.role)).toBeInTheDocument();
      for (const category of skills) {
        expect(screen.queryByText(category.category)).not.toBeInTheDocument();
      }
    });

    it("doesn't show any skill category on the default Experience tab", () => {
      render(<ExperiencePage />);
      for (const category of skills) {
        expect(screen.queryByText(category.category)).not.toBeInTheDocument();
      }
    });

    it("shows only skills (no timeline entries) on the Skills tab", () => {
      render(<ExperiencePage />);
      const skillsTab = getTab("Skills");

      fireEvent.click(skillsTab);

      expect(skillsTab).toHaveAttribute("aria-selected", "true");
      expect(getTab("Experience")).toHaveAttribute("aria-selected", "false");
      expect(getTab("Education")).toHaveAttribute("aria-selected", "false");

      for (const category of skills) {
        expect(screen.getByText(category.category)).toBeInTheDocument();
        for (const item of category.items) {
          // Some items (AWS, Git, CI/CD, Jenkins, Docker) intentionally
          // appear in more than one category — getAllByText tolerates that,
          // getByText would throw on the duplicate match.
          expect(screen.getAllByText(item).length).toBeGreaterThan(0);
        }
      }

      const education = experience.find((e) => e.type === "education")!;
      expect(screen.queryByText(education.role)).not.toBeInTheDocument();
      const payoneer = experience.find((e) => e.id === "payoneer")!;
      expect(screen.queryByText(payoneer.role)).not.toBeInTheDocument();
    });

    it("keeps the résumé link visible and unchanged after switching to every tab", () => {
      render(<ExperiencePage />);
      const resumeLink = () => screen.getByRole("link", { name: /resume/i });
      expect(resumeLink()).toHaveAttribute("href", "/resume.pdf");

      fireEvent.click(getTab("Education"));
      expect(resumeLink()).toHaveAttribute("href", "/resume.pdf");

      fireEvent.click(getTab("Skills"));
      expect(resumeLink()).toHaveAttribute("href", "/resume.pdf");

      fireEvent.click(getTab("Experience"));
      expect(resumeLink()).toHaveAttribute("href", "/resume.pdf");
    });
  });
});
