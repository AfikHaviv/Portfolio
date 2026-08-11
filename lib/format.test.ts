import { describe, expect, it } from "vitest";
import { formatDateRange } from "./format";

describe("formatDateRange", () => {
  it("shows 'Present' when no end date is given", () => {
    expect(formatDateRange("2021")).toBe("2021 — Present");
  });

  it("shows both years when an end date is given", () => {
    expect(formatDateRange("2018", "2021")).toBe("2018 — 2021");
  });
});
