import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectsPage from "./page";
import { projects } from "@/data/projects";

function getCard(name: string) {
  // Once a dialog is open it shows the same project name as its card, so
  // disambiguate by picking the heading that lives inside the grid cell
  // (role="button"), not the one inside the portal-rendered dialog
  // (role="dialog").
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

  it("renders the dialog through a portal, outside the grid's DOM subtree", () => {
    render(<ProjectsPage />);
    const first = projects[0];
    const grid = getCard(first.name).parentElement as HTMLElement;

    fireEvent.click(getCard(first.name));

    const panel = screen.getByRole("dialog", { name: first.name });
    expect(grid.contains(panel)).toBe(false);
  });

  it("wraps the dialog in a blurred backdrop overlay", () => {
    render(<ProjectsPage />);
    const first = projects[0];

    fireEvent.click(getCard(first.name));

    const panel = screen.getByRole("dialog", { name: first.name });
    expect(panel.parentElement).toHaveClass("dialog-backdrop");
  });

  it("moves focus into the dialog when it opens", () => {
    render(<ProjectsPage />);
    const first = projects[0];

    fireEvent.click(getCard(first.name));

    const panel = screen.getByRole("dialog", { name: first.name });
    expect(panel).toHaveFocus();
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
      const panel = screen.getByRole("dialog", { name: first.name });
      expect(panel).toHaveAttribute("aria-modal", "true");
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
        screen.getByRole("dialog", { name: first.name }),
      ).toBeInTheDocument();
    });

    it("swaps the panel when a different card is selected", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));
      fireEvent.click(getCard(second.name));

      expect(getCard(first.name)).toHaveAttribute("aria-expanded", "false");
      expect(getCard(second.name)).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("dialog", { name: second.name }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("dialog", { name: first.name }),
      ).not.toBeInTheDocument();
    });

    it("collapses when the same card is clicked again", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);
      fireEvent.click(card);

      expect(card).toHaveAttribute("aria-expanded", "false");
      expect(
        screen.queryByRole("dialog", { name: first.name }),
      ).not.toBeInTheDocument();
    });

    it("collapses via the panel's Close button", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));
      fireEvent.click(screen.getByRole("button", { name: /close/i }));

      expect(getCard(first.name)).toHaveAttribute("aria-expanded", "false");
      expect(
        screen.queryByRole("dialog", { name: first.name }),
      ).not.toBeInTheDocument();
    });

    it("shows a header row with the sheet number/total and a visible Close label", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("dialog", { name: first.name });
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

      const panel = screen.getByRole("dialog", { name: first.name });
      const columns = panel.querySelector(":scope > div.grid");
      expect(columns?.className).toContain("grid-cols-2");
      expect(columns?.className).toContain("max-[620px]:grid-cols-1");
    });

    it("renders notes as numbered rows, not a decimal list", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("dialog", { name: first.name });
      expect(panel.querySelector("ol")).toBeNull();
      for (const note of first.notes) {
        expect(within(panel).getByText(note)).toBeInTheDocument();
      }
    });

    it("uses the primary (accent-filled) button style for Open on GitHub", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("dialog", { name: first.name });
      const link = within(panel).getByRole("link", { name: /open on github/i });
      expect(link).toHaveClass("bg-accent");
    });

    it("uses the accent Tag variant for stack chips", () => {
      render(<ProjectsPage />);
      fireEvent.click(getCard(first.name));

      const panel = screen.getByRole("dialog", { name: first.name });
      const stackTag = within(panel).getByText(first.stack[0]);
      expect(stackTag).toHaveClass("bg-accent/10");
    });
  });

  describe("dismiss interactions", () => {
    const [first] = projects;

    function openFirst() {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);
      return card;
    }

    it("closes when clicking the backdrop, outside the dialog", () => {
      openFirst();
      const panel = screen.getByRole("dialog", { name: first.name });

      fireEvent.click(panel.parentElement as HTMLElement);

      expect(
        screen.queryByRole("dialog", { name: first.name }),
      ).not.toBeInTheDocument();
    });

    it("does not close when clicking inside the dialog", () => {
      openFirst();
      const panel = screen.getByRole("dialog", { name: first.name });

      fireEvent.click(within(panel).getByText(first.summary));

      expect(
        screen.getByRole("dialog", { name: first.name }),
      ).toBeInTheDocument();
    });

    it("closes when Escape is pressed", () => {
      openFirst();

      fireEvent.keyDown(window, { key: "Escape" });

      expect(
        screen.queryByRole("dialog", { name: first.name }),
      ).not.toBeInTheDocument();
    });

    it("wraps Tab from the last focusable element back to the first", () => {
      openFirst();
      const panel = screen.getByRole("dialog", { name: first.name });
      const closeButton = within(panel).getByRole("button", {
        name: /close/i,
      });
      const githubLink = within(panel).getByRole("link", {
        name: /open on github/i,
      });

      githubLink.focus();
      fireEvent.keyDown(panel, { key: "Tab" });

      expect(closeButton).toHaveFocus();
    });

    it("wraps Shift+Tab from the first focusable element back to the last", () => {
      openFirst();
      const panel = screen.getByRole("dialog", { name: first.name });
      const closeButton = within(panel).getByRole("button", {
        name: /close/i,
      });
      const githubLink = within(panel).getByRole("link", {
        name: /open on github/i,
      });

      closeButton.focus();
      fireEvent.keyDown(panel, { key: "Tab", shiftKey: true });

      expect(githubLink).toHaveFocus();
    });

    it("locks body scroll while open and restores it once closed", () => {
      expect(document.body.style.overflow).not.toBe("hidden");

      const card = openFirst();
      expect(document.body.style.overflow).toBe("hidden");

      fireEvent.click(screen.getByRole("button", { name: /close/i }));
      expect(card).not.toBeNull();
      expect(document.body.style.overflow).not.toBe("hidden");
    });
  });

  describe("open/close focus restoration", () => {
    const [first] = projects;

    it("returns focus to the card when the panel is closed via its Close button", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);

      fireEvent.click(screen.getByRole("button", { name: /close/i }));

      expect(card).toHaveFocus();
    });

    it("returns focus to the card when it's clicked again to collapse the panel", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);

      fireEvent.click(card);

      expect(card).toHaveFocus();
    });

    it("returns focus to the card when the dialog is dismissed via outside click", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);
      const panel = screen.getByRole("dialog", { name: first.name });

      fireEvent.click(panel.parentElement as HTMLElement);

      expect(card).toHaveFocus();
    });

    it("returns focus to the card when the dialog is dismissed via Escape", () => {
      render(<ProjectsPage />);
      const card = getCard(first.name);
      fireEvent.click(card);

      fireEvent.keyDown(window, { key: "Escape" });

      expect(card).toHaveFocus();
    });
  });
});
