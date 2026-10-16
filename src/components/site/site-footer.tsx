"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Twitter, Github, Rss, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const footerNav = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Technology & AI", href: "/#technology" },
      { label: "Education & Career", href: "/#education" },
      { label: "Business & Finance", href: "/#business" },
      { label: "Lifestyle & Productivity", href: "/#lifestyle" },
      { label: "Travel & Food", href: "/#travel" },
      { label: "Sitemap", href: "#sitemap" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About Rony Hossain", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Newsletter", href: "#newsletter" },
      { label: "Press kit", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Use", href: "/terms-of-use" },
      { label: "Cookie Policy", href: "/cookies" },
      { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
    ],
  },
];

export function SiteFooter() {
  const [subscribing, setSubscribing] = useState(false);

  return (
    <footer className="border-t border-border/60 bg-muted/30 mt-16">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        {/* Newsletter */}
        <div id="newsletter" className="grid lg:grid-cols-2 gap-8 pb-10 mb-10 border-b border-border/60">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-2">Get one good article, every week.</h3>
            <p className="text-muted-foreground">
              No spam, no fluff. Just one well-edited piece on technology, money, or living well — delivered Sunday morning.
            </p>
          </div>
          <form
            className="flex gap-2 items-end self-end w-full"
            onSubmit={async (event) => {
              event.preventDefault();
              setSubscribing(true);
              try {
                const form = event.currentTarget;
                const formData = new FormData(form);
                const response = await fetch("/api/newsletter", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    email: formData.get("email"),
                    consent: formData.get("consent") === "on",
                  }),
                });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || "Could not subscribe.");
                toast.success("You're subscribed to the newsletter.");
                form.reset();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not subscribe.");
              } finally {
                setSubscribing(false);
              }
            }}
          >
            <div className="flex-1 space-y-2">
              <label htmlFor="nl-email" className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Email address
              </label>
              <Input id="nl-email" name="email" type="email" required maxLength={254} placeholder="you@example.com" className="h-11" />
              <label htmlFor="nl-consent" className="flex items-start gap-2 text-xs text-muted-foreground">
                <input id="nl-consent" name="consent" type="checkbox" required className="mt-0.5" />
                <span>I agree to receive the weekly newsletter. I can unsubscribe at any time.</span>
              </label>
            </div>
            <Button type="submit" size="lg" disabled={subscribing} className="h-11">
              {subscribing ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand block */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground font-serif font-bold text-lg">
                R
              </span>
              <span className="font-serif text-xl font-bold">Rony Hossain</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mb-4">
              Original, practical articles on technology, AI tools, personal finance, habits, learning, and travel — written for readers who want useful answers without the filler.
            </p>
            <div className="flex items-center gap-2">
              <a href="#" aria-label="Twitter" className="size-9 flex items-center justify-center rounded-full border border-border/60 hover:bg-accent transition-colors">
                <Twitter className="size-4" />
              </a>
              <a href="#" aria-label="Email" className="size-9 flex items-center justify-center rounded-full border border-border/60 hover:bg-accent transition-colors">
                <Mail className="size-4" />
              </a>
              <a href="#" aria-label="GitHub" className="size-9 flex items-center justify-center rounded-full border border-border/60 hover:bg-accent transition-colors">
                <Github className="size-4" />
              </a>
              <a href="#" aria-label="RSS" className="size-9 flex items-center justify-center rounded-full border border-border/60 hover:bg-accent transition-colors">
                <Rss className="size-4" />
              </a>
            </div>
          </div>

          {footerNav.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold mb-3">{col.title}</p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border/60 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Rony Hossain. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart className="size-3 fill-primary text-primary" /> using Next.js &amp; Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
