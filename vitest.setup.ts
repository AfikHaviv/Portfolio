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

// jsdom doesn't implement matchMedia either (no real viewport to evaluate
// against). Default to "no query matches" — components that branch on a
// breakpoint should fall back to their non-wide/non-reduced-motion behavior
// unless a test explicitly overrides window.matchMedia for that case.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList) as typeof window.matchMedia;
}
