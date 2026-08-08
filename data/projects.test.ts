import { describe, expect, it } from "vitest";
import { projects } from "./projects";

describe("projects data", () => {
  it("has exactly 8 entries", () => {
    expect(projects).toHaveLength(8);
  });

  it("has unique ids", () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has every mechanical field populated", () => {
    for (const project of projects) {
      expect(project.id).toBeTruthy();
      expect(project.year).toBeGreaterThan(2000);
      expect(project.name).toBeTruthy();
      expect(project.blurb).toBeTruthy();
      expect(project.tags.length).toBeGreaterThan(0);
      expect(project.stack.length).toBeGreaterThan(0);
      expect(project.repo).toMatch(/^https:\/\/github\.com\/AfikHaviv\//);
    }
  });

  const RESEARCHED_SO_FAR = [
    "stock-intelligence",
    "aws-order-management",
    "respinet",
    "dermasense",
    "steam-game-rag-search",
    "asyncserverside",
  ];
  const STILL_PENDING = ["algorithms-visualizer", "connect-four"];

  it("has researched summary/notes/facts for projects covered so far", () => {
    for (const id of RESEARCHED_SO_FAR) {
      const project = projects.find((p) => p.id === id);
      expect(project?.notes.length).toBeGreaterThan(0);
      expect(project?.facts.length).toBeGreaterThan(0);
      expect(project?.summary).not.toBe(project?.blurb);
    }
  });

  it("leaves notes and facts empty for projects not yet reached", () => {
    for (const id of STILL_PENDING) {
      const project = projects.find((p) => p.id === id);
      expect(project?.notes).toEqual([]);
      expect(project?.facts).toEqual([]);
    }
  });

  it("has the corrected AWS Order Management repo link", () => {
    const aws = projects.find((p) => p.id === "aws-order-management");
    expect(aws?.repo).toBe("https://github.com/AfikHaviv/AWS_Order_Managment");
  });

  it("does not store a derived display-number field", () => {
    for (const project of projects) {
      expect(project).not.toHaveProperty("num");
    }
  });
});
