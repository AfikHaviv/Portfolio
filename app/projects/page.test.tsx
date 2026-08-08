import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectsPage from "./page";
import { projects } from "@/data/projects";

describe("ProjectsPage", () => {
  it("renders a heading for every project", () => {
    render(<ProjectsPage />);
    for (const project of projects) {
      expect(
        screen.getByRole("heading", { name: project.name }),
      ).toBeInTheDocument();
    }
  });

  it("shows a project's blurb and tags inside its own card", () => {
    render(<ProjectsPage />);
    const first = projects[0];
    const heading = screen.getByRole("heading", { name: first.name });
    const card = heading.closest('[role="button"]');
    expect(card).not.toBeNull();

    const cardScope = within(card as HTMLElement);
    expect(cardScope.getByText(first.blurb)).toBeInTheDocument();
    for (const tag of first.tags) {
      expect(cardScope.getByText(tag)).toBeInTheDocument();
    }
  });

  it("makes every card keyboard-focusable", () => {
    render(<ProjectsPage />);
    const cards = screen.getAllByRole("button");
    expect(cards).toHaveLength(projects.length);
    for (const card of cards) {
      expect(card).toHaveAttribute("tabIndex", "0");
    }
  });
});
