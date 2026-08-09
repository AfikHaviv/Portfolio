import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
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

  it("keeps the grid's column count stable when a project is selected", () => {
    render(<ProjectsPage />);
    const first = projects[0];
    const grid = getCard(first.name).parentElement;
    expect(grid?.className).toContain("grid-cols-3");

    fireEvent.click(getCard(first.name));

    expect(grid?.className).toContain("grid-cols-3");
  });

  it("renders the panel as a sibling after the grid, not beside it", () => {
    render(<ProjectsPage />);
    const first = projects[0];
    const grid = getCard(first.name).parentElement as HTMLElement;

    fireEvent.click(getCard(first.name));

    const panel = screen.getByRole("region", { name: `${first.name} details` });
    expect(
      grid.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("shows an open-case-study label that changes once the card is selected", () => {
    render(<ProjectsPage />);
    const first = projects[0];
    const card = getCard(first.name);

    expect(within(card).getByText(/open case study/i)).toBeInTheDocument();

    fireEvent.click(card);

    expect(within(card).getByText(/sheet open/i)).toBeInTheDocument();
    expect(
      within(card).queryByText(/open case study/i),
    ).not.toBeInTheDocument();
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

    it("shows a header row with the sheet number/total and a visible Close label", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("region", { name: `${first.name} details` });
      const total = String(projects.length).padStart(2, "0");
      expect(
        within(panel).getByText(new RegExp(`sheet 01 of ${total}`, "i")),
      ).toBeInTheDocument();

      const closeLabel = within(panel).getByText(/close ×/i);
      expect(closeLabel).not.toHaveClass("sr-only");
    });

    it("splits the panel into two columns, collapsing to one at 620px", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("region", { name: `${first.name} details` });
      const columns = panel.querySelector(":scope > div.grid");
      expect(columns?.className).toContain("grid-cols-2");
      expect(columns?.className).toContain("max-[620px]:grid-cols-1");
    });

    it("renders notes as numbered rows, not a decimal list", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("region", { name: `${first.name} details` });
      expect(panel.querySelector("ol")).toBeNull();
      for (const note of first.notes) {
        expect(within(panel).getByText(note)).toBeInTheDocument();
      }
    });

    it("uses the primary (accent-filled) button style for Open on GitHub", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("region", { name: `${first.name} details` });
      const link = within(panel).getByRole("link", { name: /open on github/i });
      expect(link).toHaveClass("bg-accent");
    });

    it("uses the accent Tag variant for stack chips", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("region", { name: `${first.name} details` });
      const stackTag = within(panel).getByText(first.stack[0]);
      expect(stackTag).toHaveClass("bg-accent/10");
    });
  });

  describe("wide-layout split (card moves next to the panel)", () => {
    const original = window.matchMedia;

    beforeEach(() => {
      window.matchMedia = ((query: string) =>
        ({
          matches: true,
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as MediaQueryList) as typeof window.matchMedia;
    });

    afterEach(() => {
      window.matchMedia = original;
    });

    it("puts later projects after the panel in DOM order, not before it", () => {
      render(<ProjectsPage />);
      const third = projects[2];
      const fourth = projects[3];

      fireEvent.click(getCard(third.name));

      const panel = screen.getByRole("region", { name: `${third.name} details` });
      const fourthCard = getCard(fourth.name);
      expect(
        panel.compareDocumentPosition(fourthCard) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

    it("renders the selected card compact, without its blurb or tags", () => {
      render(<ProjectsPage />);
      const first = projects[0];

      fireEvent.click(getCard(first.name));

      const card = getCard(first.name);
      expect(within(card).queryByText(first.blurb)).not.toBeInTheDocument();
      for (const tag of first.tags) {
        expect(within(card).queryByText(tag)).not.toBeInTheDocument();
      }
    });

    it("keeps other cards full-sized, with their blurb intact", () => {
      render(<ProjectsPage />);
      const [first, second] = projects;

      fireEvent.click(getCard(first.name));

      const secondCard = getCard(second.name);
      expect(within(secondCard).getByText(second.blurb)).toBeInTheDocument();
    });

    it("keeps correct sheet numbering across the split", () => {
      render(<ProjectsPage />);
      const third = projects[2];

      fireEvent.click(getCard(third.name));

      expect(
        within(getCard(projects[0].name)).getByText("01"),
      ).toBeInTheDocument();
      expect(
        within(getCard(projects[1].name)).getByText("02"),
      ).toBeInTheDocument();
      expect(within(getCard(third.name)).getByText("03")).toBeInTheDocument();
      expect(
        within(getCard(projects[3].name)).getByText("04"),
      ).toBeInTheDocument();
    });
  });

  describe("open/close scroll behavior", () => {
    const [first] = projects;
    let scrolledElements: Element[];
    // Captured once the describe body runs, after vitest.setup.ts's global
    // no-op stub is already in place — restoring to *this* (not deleting)
    // keeps other tests in this file able to open panels without throwing.
    const originalScrollIntoView = Element.prototype.scrollIntoView;

    afterEach(() => {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    });

    function spyOnScrollIntoView() {
      scrolledElements = [];
      Element.prototype.scrollIntoView = function (this: Element) {
        scrolledElements.push(this);
      };
    }

    it("scrolls the panel into view when it opens", () => {
      spyOnScrollIntoView();
      render(<ProjectsPage />);

      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("region", { name: `${first.name} details` });
      expect(scrolledElements).toContain(panel);
    });

    it("scrolls back to the card when the panel is closed via its Close button", () => {
      spyOnScrollIntoView();
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);
      scrolledElements = [];

      fireEvent.click(screen.getByRole("button", { name: /close/i }));

      expect(scrolledElements).toContain(card);
    });

    it("scrolls back to the card when it's clicked again to collapse the panel", () => {
      spyOnScrollIntoView();
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);
      scrolledElements = [];

      fireEvent.click(card);

      expect(scrolledElements).toContain(card);
    });
  });
});
