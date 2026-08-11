import type { ExperienceEntry } from "@/data/experience";
import { formatDateRange } from "@/lib/format";

const kindLabels: Record<ExperienceEntry["type"], string> = {
  work: "Employment",
  education: "Education",
  military: "Military Service",
};

interface TimelineItemProps {
  entry: ExperienceEntry;
}

// Blueprint-free by design (DESIGN.md §3.5) — a plain label/content row,
// unlike the .blueprint cards used for Record/Skills.
export function TimelineItem({ entry }: TimelineItemProps) {
  return (
    <div className="border-divider grid grid-cols-[200px_1fr] gap-8 border-b py-8 last:border-b-0 max-[620px]:grid-cols-1 max-[620px]:gap-3">
      <div>
        <p className="font-heading text-foreground text-base font-semibold tracking-wide uppercase">
          {formatDateRange(entry.startDate, entry.endDate)}
        </p>
        <p className="text-accent-strong font-heading mt-1 text-sm font-semibold tracking-wide uppercase">
          {kindLabels[entry.type]}
        </p>
      </div>
      <div>
        <h3 className="font-heading text-foreground text-2xl font-semibold tracking-tight uppercase">
          {entry.role}
        </h3>
        <p className="text-accent-strong mt-1 text-base font-medium">
          {entry.organization}
        </p>
        <ul className="mt-4 list-none space-y-2">
          {entry.highlights.map((highlight, index) => (
            <li
              key={`${entry.id}-${index}`}
              className="text-foreground/80 flex gap-2 text-base"
            >
              <span className="text-accent-strong" aria-hidden="true">
                +
              </span>
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
