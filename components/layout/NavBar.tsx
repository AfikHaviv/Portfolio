"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CloseIcon } from "@/components/icons/Close";
import { MenuIcon } from "@/components/icons/Menu";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { navLinks, siteConfig } from "@/lib/site-config";

function isLinkActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function NavBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="border-divider bg-background/90 sticky top-0 z-40 border-b backdrop-blur">
      <nav className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-heading text-foreground tracking-wide uppercase"
          onClick={() => setOpen(false)}
        >
          {siteConfig.name}
        </Link>

        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-1 sm:flex">
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "text-accent-strong"
                        : "text-foreground/70 hover:text-accent-strong",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Button href="/contact" variant="primary" className="px-4 py-2">
            Get in touch
          </Button>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
            className="text-foreground/70 hover:bg-accent/10 inline-flex items-center justify-center p-2 transition-transform duration-150 ease-spring active:scale-90 motion-reduce:active:scale-100 sm:hidden"
          >
            {open ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      <div
        id="mobile-nav"
        inert={!open}
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-spring motion-reduce:transition-none sm:hidden",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        {/* The overflow-hidden clip lives on this wrapper, not the bordered
            `ul` itself — a bordered element with its own overflow-hidden
            can't shrink past its border, leaving a stray hairline at
            grid-rows-[0fr]. Clipping an unbordered ancestor instead lets it
            collapse cleanly to 0. */}
        <div className="overflow-hidden">
          <ul className="border-divider flex flex-col gap-1 border-t px-6 py-4">
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block px-3 py-2 text-base font-medium transition-colors",
                      active
                        ? "text-accent-strong"
                        : "text-foreground/70 hover:bg-accent/10 hover:text-accent-strong",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}
