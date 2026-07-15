import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

// Covers the create-next-app placeholder; rewrite against the real Hero
// content once CLAUDE.md's Build Order step 3 replaces this page.
describe("Home", () => {
  it("renders the placeholder heading", () => {
    render(<Home />);
    expect(
      screen.getByText("To get started, edit the page.tsx file."),
    ).toBeInTheDocument();
  });
});
