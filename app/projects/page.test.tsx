import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectsPage from "./page";
import { projects } from "@/data/projects";

function getCard(name: string) {
  // Once a panel is open it shows the same project name as its card, so
  // disambiguate by picking the heading that lives inside the grid cell
  // (role="button"), not the one inside the panel (role="region").
  const headings = screen.getAllByRole("heading", { name });
  const heading = headings.find((h) => h.closest('[role="button"]'));
  return heading!.closest('[role="button"]') as HTMLElement;
}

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

  it("shows 4 columns unselected and shifts to 2 when a project is selected", () => {
    render(<ProjectsPage />);
    const first = projects[0];
    const grid = getCard(first.name).parentElement;
    expect(grid?.className).toContain("grid-cols-4");

    fireEvent.click(getCard(first.name));

    expect(grid?.className).toContain("grid-cols-2");
    expect(grid?.className).not.toContain("grid-cols-4");
  });

  describe("case-study panel", () => {
    const [first, second] = projects;

    it("opens on click and reflects state via aria-expanded", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      expect(card).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(card);

      expect(card).toHaveAttribute("aria-expanded", "true");
      const panel = screen.getByRole("region", { name: `${first.name} details` });
      expect(within(panel).getByText(first.summary)).toBeInTheDocument();
      expect(
        within(panel).getByRole("link", { name: /open on github/i }),
      ).toHaveAttribute("href", first.repo);
    });

    it("opens on Enter keydown, same as click", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);

      fireEvent.keyDown(card, { key: "Enter" });

      expect(card).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("region", { name: `${first.name} details` }),
      ).toBeInTheDocument();
    });

    it("swaps the panel when a different card is selected", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));
      fireEvent.click(getCard(second.name));

      expect(getCard(first.name)).toHaveAttribute("aria-expanded", "false");
      expect(getCard(second.name)).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("region", { name: `${second.name} details` }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("region", { name: `${first.name} details` }),
      ).not.toBeInTheDocument();
    });

    it("collapses when the same card is clicked again", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);
      fireEvent.click(card);

      expect(card).toHaveAttribute("aria-expanded", "false");
      expect(
        screen.queryByRole("region", { name: `${first.name} details` }),
      ).not.toBeInTheDocument();
    });

    it("collapses via the panel's Close button", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));
      fireEvent.click(screen.getByRole("button", { name: /close/i }));

      expect(getCard(first.name)).toHaveAttribute("aria-expanded", "false");
      expect(
        screen.queryByRole("region", { name: `${first.name} details` }),
      ).not.toBeInTheDocument();
    });
  });
});
