import { SkillCategoryCard } from "@/components/experience/SkillCategoryCard";
import { cn } from "@/lib/cn";
import type { SkillCategory } from "@/data/skills";

interface SkillsGridProps {
  categories: SkillCategory[];
}

// Same breakpoints as ProjectGrid, for visual consistency with /projects.
const GRID_COLS = "grid-cols-3 max-[780px]:grid-cols-2 max-[520px]:grid-cols-1";

export function SkillsGrid({ categories }: SkillsGridProps) {
  return (
    <div className={cn("grid gap-6", GRID_COLS)}>
      {categories.map((category) => (
        <SkillCategoryCard key={category.category} category={category} />
      ))}
    </div>
  );
}
