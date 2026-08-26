import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

// Plain text link, not the shared Button component — Button's base class
// always includes a border, which this callout deliberately doesn't want.
export function ResumeCallout() {
  return (
    <Link
      href={siteConfig.resumeUrl}
      className="text-accent-strong hover:text-accent-hover font-heading focus-visible:outline-accent inline-block text-base font-semibold tracking-wide uppercase outline-none transition-[color,transform] duration-200 ease-spring hover:scale-105 hover:underline active:scale-100 motion-reduce:hover:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      Resume ↓
    </Link>
  );
}
