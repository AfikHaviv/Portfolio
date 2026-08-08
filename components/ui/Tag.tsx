import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface TagProps {
  children: ReactNode;
  className?: string;
}

export function Tag({ children, className }: TagProps) {
  return (
    <span
      className={cn(
        "border-divider text-foreground/80 border px-2 py-0.5 text-xs font-medium tracking-wide uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}
