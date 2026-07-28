// Single source of truth for site-wide identity, copy, and links.
// TODO: fill in the marked placeholders with real content.
export const siteConfig = {
  name: "Afik Haviv",
  title: "Software Engineer", // TODO: replace with your real title
  tagline: "I build clean, fast, and accessible web experiences.", // TODO
  email: "afikhaviv12@gmail.com",
  location: "City, Country", // TODO
  social: {
    github: "https://github.com/your-username", // TODO
    linkedin: "https://linkedin.com/in/your-username", // TODO
  },
  resumeUrl: "/resume.pdf",
  baseUrl: "https://your-domain.vercel.app", // TODO: update once deployed
} as const;

export interface NavLink {
  href: string;
  label: string;
}

export const navLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
];
