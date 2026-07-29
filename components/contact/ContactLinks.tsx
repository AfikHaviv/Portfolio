import { Button } from "@/components/ui/Button";
import { GithubIcon } from "@/components/icons/Github";
import { LinkedinIcon } from "@/components/icons/Linkedin";
import { MailIcon } from "@/components/icons/Mail";
import { siteConfig } from "@/lib/site-config";

export function ContactLinks() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button href={`mailto:${siteConfig.email}`}>
        <MailIcon className="h-4 w-4" />
        Email Me
      </Button>
      <Button variant="secondary" href={siteConfig.social.github}>
        <GithubIcon className="h-4 w-4" />
        GitHub
      </Button>
      <Button variant="secondary" href={siteConfig.social.linkedin}>
        <LinkedinIcon className="h-4 w-4" />
        LinkedIn
      </Button>
    </div>
  );
}
