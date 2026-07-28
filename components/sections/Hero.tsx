import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-6 py-24 sm:py-32">
      <p className="mb-4 font-mono text-sm font-medium tracking-wide text-blue-600 uppercase dark:text-blue-400">
        Hi, I&apos;m
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-6xl dark:text-zinc-50">
        {siteConfig.name}
      </h1>
      <p className="mt-4 text-xl font-medium text-zinc-700 dark:text-zinc-300">
        {siteConfig.title}
      </p>
      <p className="mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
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
