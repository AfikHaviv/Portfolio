import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// vitest.config.mts doesn't set test.globals, so Testing Library's
// automatic afterEach cleanup never registers — do it explicitly so
// multiple `it` blocks in one file don't render on top of each other.
afterEach(() => {
  cleanup();
});

// jsdom doesn't implement scrollIntoView at all (it has no layout engine),
// so any component that calls it throws in tests unless something stubs it.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
