import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "neutral" | "accent";

const variants: Record<Variant, string> = {
  neutral: "border-divider text-foreground/80",
  accent: "border-accent/40 bg-accent/10 text-accent-strong",
};

interface TagProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}

export function Tag({ children, variant = "neutral", className }: TagProps) {
  return (
    <span
      className={cn(
        "border px-2 py-0.5 text-xs font-medium tracking-wide uppercase",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
