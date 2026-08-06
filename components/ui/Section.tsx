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
            <p className="text-accent-strong text-sm font-semibold tracking-wide uppercase">
              {eyebrow}
            </p>
          )}
          {title && (
            <h1 className="font-heading text-foreground text-3xl font-semibold tracking-tight uppercase sm:text-4xl">
              {title}
            </h1>
          )}
          {description && (
            <p className="text-foreground/80 max-w-2xl text-lg">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
