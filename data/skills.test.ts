import { describe, expect, it } from "vitest";
import { skills } from "./skills";

describe("skills data", () => {
  it("has exactly 6 categories in the documented order", () => {
    expect(skills.map((s) => s.category)).toEqual([
      "Programming Languages",
      "Frameworks & Tools",
      "Computer Science Concepts",
      "Machine Learning & AI",
      "Infrastructure",
      "Languages",
    ]);
  });

  it("has every category populated with at least one item", () => {
    for (const category of skills) {
      expect(category.items.length).toBeGreaterThan(0);
    }
  });

  it("lists CI/CD and Jenkins as separate tags in both Frameworks & Tools and Infrastructure", () => {
    const frameworks = skills.find((s) => s.category === "Frameworks & Tools");
    const infra = skills.find((s) => s.category === "Infrastructure");
    for (const category of [frameworks, infra]) {
      expect(category?.items).toContain("CI/CD");
      expect(category?.items).toContain("Jenkins");
      expect(category?.items).not.toContain("CI/CD with Jenkins");
    }
  });

  it("has the Languages category as name/proficiency pairs", () => {
    const languages = skills.find((s) => s.category === "Languages");
    expect(languages?.items).toEqual([
      "Hebrew — Native",
      "English — Highly Proficient",
    ]);
  });
});
