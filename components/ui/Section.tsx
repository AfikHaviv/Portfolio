import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
  children?: ReactNode;
  id?: string;
}

// Shared page-section shell: consistent max-width, spacing, and an
// optional eyebrow/title/description heading block used by every route.
export function Section({
  eyebrow,
  title,
  description,
  className,
  children,
  id,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn("mx-auto w-full max-w-3xl px-6 py-16 sm:py-20", className)}
    >
      {(eyebrow || title || description) && (
        <div className="mb-10 space-y-3">
          {eyebrow && (
            <p className="font-mono text-sm font-medium tracking-wide text-blue-600 uppercase dark:text-blue-400">
              {eyebrow}
            </p>
          )}
          {title && (
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
              {title}
            </h1>
          )}
          {description && (
            <p className="max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
