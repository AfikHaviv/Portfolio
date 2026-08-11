import { ResumeCallout } from "@/components/experience/ResumeCallout";
import { projects } from "@/data/projects";

interface RecordStat {
  property: string;
  value: string;
  remark: string;
}

// Row 04's value is derived from the real project count, not hardcoded — it
// can't silently drift out of sync with /projects the way a fixed number could.
const stats: RecordStat[] = [
  {
    property: "Degree",
    value: "B.Sc. CS",
    remark: "Holon Institute of Technology, 2023–2026",
  },
  {
    property: "Final GPA",
    value: "96",
    remark: "2 Times Dean's List, Top 5% of class",
  },
  {
    property: "Key Perfect-Score Courses",
    value: String(100),
    remark: "Algorithms, Operating Systems, Machine Learning, Database Systems",
  },
  {
    property: "Completed Projects",
    value: String(projects.length),
    remark: "Full-stack, ML, and serverless case studies",
  },
];

const columnHeaderClasses =
  "font-heading text-foreground/60 text-sm font-semibold tracking-wide uppercase px-3 pb-2 text-left";

// Real <table> markup with border-collapse: row separators (border-b on
// <tr>) render cleanly full-width under collapse; no vertical borders are
// set anywhere — column separation comes from the <colgroup> widths below,
// not from lines, matching the reference layout exactly.
export function RecordTable() {
  return (
    <div className="blueprint p-6">
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-heading text-foreground text-2xl font-bold tracking-tight uppercase">
          My Record
        </p>
        <ResumeCallout />
      </div>

      <table className="border-divider mt-4 w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-[4%]" />
          <col className="w-[27%]" />
          <col className="w-[27%]" />
          <col className="w-[42%]" />
        </colgroup>
        <thead>
          <tr className="border-divider border-b-2 max-[520px]:hidden">
            <th className={columnHeaderClasses}>No.</th>
            <th className={columnHeaderClasses}>Property</th>
            <th className={columnHeaderClasses}>Value</th>
            <th className={columnHeaderClasses}>Remark</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((stat, index) => (
            <tr
              key={stat.property}
              data-record-row
              className="border-divider hover:bg-foreground/5 border-b transition-colors max-[520px]:grid max-[520px]:grid-cols-[2rem_1fr]"
            >
              <td className="text-accent-strong font-heading px-3 py-3 align-baseline font-bold max-[520px]:row-span-3">
                {String(index + 1).padStart(2, "0")}
              </td>
              <td className="font-heading text-foreground/80 px-3 py-3 align-baseline text-base tracking-wide max-[520px]:col-start-2 max-[520px]:row-start-1">
                {stat.property}
              </td>
              <td className="font-heading text-foreground px-3 py-3 align-baseline text-2xl font-bold max-[520px]:col-start-2 max-[520px]:row-start-2">
                {stat.value}
              </td>
              <td className="text-foreground/60 px-3 py-3 align-baseline text-sm max-[520px]:col-start-2 max-[520px]:row-start-3">
                {stat.remark}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="text-foreground/70 mt-4 text-sm">
        Hebrew — Native. English — Highly Proficient.
      </p>
    </div>
  );
}
