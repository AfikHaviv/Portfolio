import { Tag } from "@/components/ui/Tag";
import type { SkillCategory } from "@/data/skills";

interface SkillCategoryCardProps {
  category: SkillCategory;
}

export function SkillCategoryCard({ category }: SkillCategoryCardProps) {
  return (
    <div className="blueprint interactive p-6">
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
      <h3 className="font-heading text-foreground text-lg font-semibold tracking-tight uppercase">
        {category.category}
      </h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {category.items.map((item) => (
          <Tag key={item} variant="accent">
            {item}
          </Tag>
        ))}
      </div>
    </div>
  );
}
