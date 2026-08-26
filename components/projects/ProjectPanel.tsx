"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/data/projects";

interface ProjectPanelProps {
  project: Project;
  num: string;
  total: string;
  onClose: () => void;
}

// Focusable-descendant selector for the Tab trap below. This dialog only
// ever contains the Close button and the "Open on GitHub" link, but the
// selector isn't hardcoded to those two so it keeps working if the content
// changes.
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// There's nothing to actually subscribe to — this only exists to give
// useSyncExternalStore a server/client snapshot split, which is what lets
// the mount-guard below avoid a setState call inside an effect body.
function subscribeNever() {
  return () => {};
}

export function ProjectPanel({ project, num, total, onClose }: ProjectPanelProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headingId = useId();

  // Portals need a browser DOM to render into, which doesn't exist during
  // SSR. `getServerSnapshot` (false) vs. `getSnapshot` (true) gives us that
  // split without a setState-in-effect.
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

  // A callback ref, not a `useEffect(..., [])`: the dialog only exists in
  // the DOM once `mounted` flips true and the portal actually renders — one
  // render *after* this component's own mount. An effect tied to mount
  // would fire too early and never re-run once the node shows up. A
  // callback ref instead fires exactly when the node is attached, on
  // whichever render that happens, and still leaves `panelRef.current` set
  // for later use.
  const setPanelRef = useCallback((node: HTMLDivElement | null) => {
    panelRef.current = node;
    node?.focus({ preventScroll: true });
  }, []);

  // Escape closes from anywhere, not just while focus is inside the dialog
  // — matches native <dialog> behavior and doesn't depend on the Tab trap
  // below having kept focus where it should.
  useEffect(() => {
    function handleWindowKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [onClose]);

  // Lock background scroll for as long as the dialog is mounted, restoring
  // whatever the page's own overflow/padding was (not assuming either was
  // empty). Hiding the scrollbar frees up its width, which the page then
  // reflows into — a visible sideways shift of everything behind the
  // backdrop. Adding back exactly that width as padding keeps the content
  // box the same size as when the (now-hidden) scrollbar was still there.
  useEffect(() => {
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  function handleBackdropClick(e: ReactMouseEvent<HTMLDivElement>) {
    // Only a click that both started and ended directly on the scrim
    // dismisses — a click that bubbled up from the dialog card (or any of
    // its content) must not.
    if (e.target === e.currentTarget) onClose();
  }

  // Minimal focus trap: Tab/Shift+Tab past either end of the dialog's
  // focusable elements wraps around instead of escaping into the (visually
  // blurred, but still-present) page behind it.
  function handleDialogKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab") return;
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      FOCUSABLE_SELECTOR,
    );
    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && (active === first || active === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    } else if (!e.shiftKey && active === panelRef.current) {
      e.preventDefault();
      first.focus();
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div className="dialog-backdrop" onClick={handleBackdropClick}>
      <div
        ref={setPanelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className="blueprint dialog bg-background relative w-full max-w-3xl p-6 outline-none"
      >
        <i className="corner tl" />
        <i className="corner tr" />
        <i className="corner bl" />
        <i className="corner br" />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <h3
            id={headingId}
            className="font-heading text-foreground text-xl font-semibold tracking-tight uppercase"
          >
            {project.name}
          </h3>
          <div className="flex shrink-0 items-center gap-4">
            <p className="text-foreground/60 font-heading text-xs font-semibold tracking-wide uppercase">
              Sheet {num} of {total}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="text-foreground/60 hover:text-foreground focus-visible:outline-accent font-heading text-xs font-semibold tracking-wide uppercase outline-none transition-transform duration-150 ease-spring active:scale-90 motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Close ×
            </button>
          </div>
        </div>

        <div className="border-divider mt-4 border-t" />

        <div className="mt-6 grid grid-cols-2 gap-x-10 gap-y-8 max-[620px]:grid-cols-1">
          <div>
            <p className="text-foreground/80 text-sm">{project.summary}</p>

            <p className="text-accent-strong font-heading mt-6 text-xs font-semibold tracking-wide uppercase">
              Notes
            </p>
            <div className="mt-2 text-sm">
              {project.notes.map((note, index) => (
                <div
                  key={note}
                  className="border-divider grid grid-cols-[2.5rem_1fr] gap-4 border-b py-3"
                >
                  <span className="text-accent-strong font-heading font-bold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-foreground/80">{note}</p>
                </div>
              ))}
            </div>

            <Button href={project.repo} variant="primary" className="mt-6">
              Open on GitHub →
            </Button>
          </div>

          <div>
            <p className="text-accent-strong font-heading text-xs font-semibold tracking-wide uppercase">
              Stack
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <Tag key={tech} variant="accent">
                  {tech}
                </Tag>
              ))}
            </div>

            <p className="text-accent-strong font-heading mt-6 text-xs font-semibold tracking-wide uppercase">
              Register
            </p>
            <dl className="mt-2 text-sm">
              {project.facts.map((fact) => (
                <div
                  key={fact.k}
                  className="border-divider grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-b py-2"
                >
                  <dt className="text-foreground/70 font-heading tracking-wide uppercase">
                    {fact.k}
                  </dt>
                  <dd className="text-foreground">{fact.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
