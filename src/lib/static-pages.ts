export type StaticPageKey = "about" | "contact" | "privacy" | "terms" | "cookies" | "affiliate";

export const STATIC_PAGE_META: Record<
  StaticPageKey,
  { title: string; subtitle: string; updated: string; path: string }
> = {
  about: {
    title: "About Rony Hossain",
    subtitle: "Writer, builder, and lifelong learner.",
    updated: "October 2026",
    path: "/about",
  },
  contact: {
    title: "Get in touch",
    subtitle: "Topic suggestions, corrections, or just hello.",
    updated: "October 2026",
    path: "/contact",
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "What we collect, why we collect it, and your rights.",
    updated: "October 2026",
    path: "/privacy",
  },
  terms: {
    title: "Terms of Use",
    subtitle: "The rules of the road for using this site.",
    updated: "October 2026",
    path: "/terms-of-use",
  },
  cookies: {
    title: "Cookie Policy",
    subtitle: "How cookies and similar technologies are used.",
    updated: "October 2026",
    path: "/cookies",
  },
  affiliate: {
    title: "Affiliate Disclosure",
    subtitle: "How this site earns revenue through affiliate links.",
    updated: "October 2026",
    path: "/affiliate-disclosure",
  },
};
