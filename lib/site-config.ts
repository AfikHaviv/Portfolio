// Single source of truth for site-wide identity, copy, and links.

export const siteConfig = {
  name: "Afik Haviv",
  title: "Software Engineer",
  tagline:
    "Software Engineer specializing in backend development and applied machine learning.",
  email: "afikhaviv1@gmail.com",
  // Dedicated inbox for contact-form submissions, kept separate from `email` above.
  contactEmail: "afikhaviv2@gmail.com",
  location: "Israel",
  social: {
    github: "https://github.com/AfikHaviv",
    linkedin: "https://linkedin.com/in/afikhaviv",
  },
  resumeUrl: "/resume.pdf",
  baseUrl: "https://afik-haviv-portfolio.vercel.app/",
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
