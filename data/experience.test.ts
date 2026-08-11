import { describe, expect, it } from "vitest";
import { experience } from "./experience";

describe("experience data", () => {
  it("has exactly 3 entries in the order Payoneer, HIT, IDF", () => {
    expect(experience.map((e) => e.id)).toEqual(["payoneer", "hit", "idf"]);
  });

  it("has unique ids", () => {
    const ids = experience.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("assigns the correct type to each entry", () => {
    expect(experience.find((e) => e.id === "payoneer")?.type).toBe("work");
    expect(experience.find((e) => e.id === "hit")?.type).toBe("education");
    expect(experience.find((e) => e.id === "idf")?.type).toBe("military");
  });

  it("has every entry populated with role/organization/startDate/highlights", () => {
    for (const entry of experience) {
      expect(entry.role).toBeTruthy();
      expect(entry.organization).toBeTruthy();
      expect(entry.startDate).toMatch(/^\d{4}$/);
      expect(entry.highlights.length).toBeGreaterThan(0);
    }
  });

  it("leaves Payoneer's endDate unset (still current)", () => {
    expect(
      experience.find((e) => e.id === "payoneer")?.endDate,
    ).toBeUndefined();
  });

  it("gives HIT and IDF both a startDate and an endDate", () => {
    expect(experience.find((e) => e.id === "hit")?.endDate).toBe("2026");
    expect(experience.find((e) => e.id === "idf")?.endDate).toBe("2021");
  });

  it("includes Database Systems in HIT's key courses, per direct user correction", () => {
    const hit = experience.find((e) => e.id === "hit");
    expect(hit?.highlights.some((h) => h.includes("Database Systems"))).toBe(
      true,
    );
  });
});
