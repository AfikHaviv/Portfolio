import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tag } from "./Tag";

describe("Tag", () => {
  it("defaults to the neutral outline style", () => {
    render(<Tag>React</Tag>);
    const tag = screen.getByText("React");
    expect(tag.className).toContain("border-divider");
    expect(tag.className).not.toContain("bg-accent");
  });

  it("renders an accent-tinted background and border when variant is 'accent'", () => {
    render(<Tag variant="accent">React</Tag>);
    const tag = screen.getByText("React");
    expect(tag.className).toContain("bg-accent");
    expect(tag.className).toContain("border-accent");
  });
});
