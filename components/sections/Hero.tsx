import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-6 py-24 sm:py-32">
      <p className="text-accent-strong mb-4 text-sm font-semibold tracking-wide uppercase">
        Hi, I&apos;m
      </p>
      <h1 className="font-heading text-foreground text-4xl font-semibold tracking-tight uppercase sm:text-6xl sm:tracking-[-0.02em]">
        {siteConfig.name}
      </h1>
      <p className="text-foreground/90 mt-4 text-xl font-medium">
        {siteConfig.title}
      </p>
      <p className="text-foreground/80 mt-4 max-w-xl text-lg">
        {siteConfig.tagline}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button href="/projects">View Projects</Button>
        <Button href="/contact" variant="secondary">
          Get in Touch
        </Button>
      </div>
    </section>
  );
}
