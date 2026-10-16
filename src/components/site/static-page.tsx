"use client";

import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { Mail, MapPin, MessageSquare, ArrowLeft, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { STATIC_PAGE_META, type StaticPageKey } from "@/lib/static-pages";

export function StaticPage({
  page,
  onBack,
  onNavigate,
}: {
  page: StaticPageKey;
  onBack: () => void;
  onNavigate: (page: StaticPageKey) => void;
}) {
  const meta = STATIC_PAGE_META[page];

  return (
    <>
      {/* Hero header */}
      <section className="border-b border-border/60 bg-gradient-to-b from-accent/40 to-background">
        <div className="container max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 mb-6 -ml-2">
            <ArrowLeft className="size-4" /> Back to site
          </Button>
          <Badge variant="outline" className="mb-3 gap-1.5">
            <Clock className="size-3" /> Updated {meta.updated}
          </Badge>
          <h1 className="font-serif text-3xl md:text-5xl font-bold tracking-tight mb-3">{meta.title}</h1>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{meta.subtitle}</p>
        </div>
      </section>

      {/* Content */}
      <div className="container max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14">
        {page === "about" && <AboutContent onNavigate={onNavigate} />}
        {page === "contact" && <ContactContent />}
        {page === "privacy" && <PrivacyContent onNavigate={onNavigate} />}
        {page === "terms" && <TermsContent onNavigate={onNavigate} />}
        {page === "cookies" && <CookiesContent onNavigate={onNavigate} />}
        {page === "affiliate" && <AffiliateContent onNavigate={onNavigate} />}
      </div>

      {/* Related pages */}
      <section className="border-t border-border/60 bg-muted/30">
        <div className="container max-w-4xl mx-auto px-4 md:px-6 py-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-4">Related pages</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(Object.keys(STATIC_PAGE_META) as StaticPageKey[])
              .filter((k) => k !== page)
              .map((k) => (
                <button
                  key={k}
                  onClick={() => onNavigate(k)}
                  className="text-left p-4 rounded-lg border border-border/60 hover:border-border hover:bg-accent/40 transition-all group"
                >
                  <p className="font-serif font-bold text-base mb-1 group-hover:text-primary transition-colors">
                    {STATIC_PAGE_META[k].title}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{STATIC_PAGE_META[k].subtitle}</p>
                </button>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}

function AboutContent({ onNavigate }: { onNavigate: (p: StaticPageKey) => void }) {
  return (
    <article className="article-prose">
      <p>
        I&apos;m Rony Hossain — a writer and builder who got tired of the gap between &ldquo;here&apos;s a 3,000-word SEO article that says nothing&rdquo; and &ldquo;here&apos;s a real answer to your question.&rdquo; This site is my attempt to close that gap, one article at a time.
      </p>
      <p>
        I write about technology, AI tools, personal finance, habits, learning, and travel. The throughline is practicality: every piece is built around a real question a real person might ask, and the answer is what I&apos;d tell a friend — not what ranks on Google.
      </p>
      <h2>What you&apos;ll find here</h2>
      <ul>
        <li><strong>Technology &amp; AI</strong> — practical guides for non-engineers, written without hype or jargon.</li>
        <li><strong>Education &amp; Career</strong> — frameworks for learning faster and making better career decisions.</li>
        <li><strong>Business &amp; Finance</strong> — money advice for normal people who don&apos;t want to read 12-tab spreadsheets.</li>
        <li><strong>Lifestyle &amp; Productivity</strong> — habits, routines, and daily systems that actually survive real life.</li>
        <li><strong>Home &amp; Gardening</strong> — the simplest version of plants, home, and life that works.</li>
        <li><strong>Travel &amp; Food</strong> — how to eat and explore like a local, without the tourist traps.</li>
      </ul>
      <h2>Editorial principles</h2>
      <p>
        Every article is original. I research, write, fact-check, and edit each piece myself. If I use AI to help draft, I rewrite and verify every claim. I don&apos;t accept paid placements. If I link to a product, it&apos;s because I think it&apos;s genuinely useful — and if it&apos;s an affiliate link, I&apos;ll say so.
      </p>
      <h2>The business model</h2>
      <p>
        This site is supported by ads and, eventually, affiliate links and a newsletter. The goal is to keep the writing free and the editorial process independent. If that model fails, I&apos;ll find another one. What I won&apos;t do is trade quality for short-term revenue. You can read more in the <button onClick={() => onNavigate("affiliate")} className="text-primary underline underline-offset-2 hover:text-primary/80">affiliate disclosure</button>.
      </p>
      <p>
        Thanks for reading. If you have a question, a topic suggestion, or just want to say hello, the <button onClick={() => onNavigate("contact")} className="text-primary underline underline-offset-2 hover:text-primary/80">contact page</button> is the easiest way to reach me.
      </p>
    </article>
  );
}

function ContactContent() {
  const [sending, setSending] = useState(false);

  return (
    <div className="grid md:grid-cols-2 gap-10">
      <article className="article-prose">
        <p>
          I read every message, though I can&apos;t always reply quickly. If you&apos;re writing about a factual error in an article, please include the article title and a source for the correction — I&apos;ll fix it and credit you.
        </p>
        <h2>Best ways to reach me</h2>
        <ul>
          <li className="flex items-center gap-2"><Mail className="size-4 text-primary" /> <a href="mailto:ronyhossain16256@gmail.com">ronyhossain16256@gmail.com</a></li>
          <li className="flex items-center gap-2"><MessageSquare className="size-4 text-primary" /> Reply to any newsletter</li>
          <li className="flex items-center gap-2"><MapPin className="size-4 text-primary" /> Online, everywhere</li>
        </ul>
        <h2>What I&apos;d love to hear</h2>
        <ul>
          <li>Topic suggestions for future articles</li>
          <li>Factual corrections with sources</li>
          <li>Stories about how an article helped (or didn&apos;t)</li>
          <li>Press or partnership inquiries</li>
        </ul>
        <h2>Response time</h2>
        <p>
          I aim to respond within 3–5 business days. For corrections to published articles, I&apos;ll typically reply within 24 hours and update the article the same day if the correction checks out.
        </p>
      </article>

      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setSending(true);
          try {
            const form = event.currentTarget;
            const response = await fetch("/api/contact", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Could not send your message.");
            toast.success("Message sent! I'll be in touch within 3-5 business days.");
            form.reset();
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not send your message.");
          } finally {
            setSending(false);
          }
        }}
        className="space-y-4 bg-card border border-border/60 rounded-xl p-6 self-start"
      >
        <div>
          <Label htmlFor="c-name" className="mb-1.5">Name</Label>
          <Input id="c-name" name="name" required maxLength={120} placeholder="Your name" />
        </div>
        <div>
          <Label htmlFor="c-email" className="mb-1.5">Email</Label>
          <Input id="c-email" name="email" type="email" required maxLength={254} placeholder="you@example.com" />
        </div>
        <div>
          <Label htmlFor="c-subject" className="mb-1.5">Subject</Label>
          <Input id="c-subject" name="subject" required maxLength={200} placeholder="What's this about?" />
        </div>
        <div>
          <Label htmlFor="c-msg" className="mb-1.5">Message</Label>
          <Textarea id="c-msg" name="message" required maxLength={10000} rows={5} placeholder="Tell me more..." />
        </div>
        <Button type="submit" disabled={sending} className="w-full">
          {sending ? "Sending..." : "Send message"}
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          By submitting, you agree to our <a href="/privacy" className="underline hover:text-foreground">privacy policy</a>.
        </p>
      </form>
    </div>
  );
}

function PrivacyContent({ onNavigate }: { onNavigate: (p: StaticPageKey) => void }) {
  return (
    <article className="article-prose">
      <p>
        This policy describes what we collect, why we collect it, and what you can do about it. We wrote it to be readable, not to hide anything. If anything is unclear, please <button onClick={() => onNavigate("contact")} className="text-primary underline underline-offset-2 hover:text-primary/80">contact us</button>.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Analytics data</strong> — basic, anonymized traffic data (page views, referrer, country, device type) to understand which articles are useful.</li>
        <li><strong>Newsletter email</strong> — your email address, if you subscribe. Used only to send you the newsletter.</li>
        <li><strong>Contact form submissions</strong> — your name, email, and message, if you contact us.</li>
        <li><strong>Admin account</strong> — your email and a hashed password, if you have an admin account.</li>
      </ul>
      <h2>Advertising &amp; cookies</h2>
      <p>
        We use Google AdSense to display ads. AdSense and its partners may use cookies to serve ads based on your prior visits to this and other websites. For full details on how cookies work here, see our <button onClick={() => onNavigate("cookies")} className="text-primary underline underline-offset-2 hover:text-primary/80">cookie policy</button>. You can opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google&apos;s Ads Settings</a>.
      </p>
      <p>
        We do not sell your personal data. We use Brevo to deliver contact messages and manage newsletter subscriptions, and may share data with service providers needed to operate this site (analytics and advertising). Affiliate relationships are disclosed in our <button onClick={() => onNavigate("affiliate")} className="text-primary underline underline-offset-2 hover:text-primary/80">affiliate disclosure</button>.
      </p>
      <h2>How long we keep data</h2>
      <ul>
        <li>Analytics data: aggregated and anonymized, kept indefinitely.</li>
        <li>Newsletter email: until you unsubscribe.</li>
        <li>Contact form submissions: up to 12 months.</li>
        <li>Admin account: until you request deletion.</li>
      </ul>
      <h2>Your rights</h2>
      <p>
        You can request access to, correction of, or deletion of your personal data at any time. To exercise these rights, email <a href="mailto:ronyhossain16256@gmail.com">ronyhossain16256@gmail.com</a> and we&apos;ll respond within 30 days.
      </p>
      <h2>Children&apos;s privacy</h2>
      <p>
        This site is not directed to children under 13, and we do not knowingly collect personal information from children. If you believe a child has provided us with information, please contact us and we will delete it.
      </p>
      <h2>Changes to this policy</h2>
      <p>
        If we materially change this policy, we&apos;ll update the &ldquo;last updated&rdquo; date above and note the change in the next newsletter. Continued use of the site after changes constitutes acceptance.
      </p>
    </article>
  );
}

function TermsContent({ onNavigate }: { onNavigate: (p: StaticPageKey) => void }) {
  return (
    <article className="article-prose">
      <p>
        By accessing this website, you agree to these terms. They&apos;re written in plain English because we believe legal documents should be readable.
      </p>
      <h2>Your use of the content</h2>
      <p>
        All articles on this site are © Rony Hossain. You may share excerpts (up to 100 words) with a link back to the original article. For longer excerpts or republication, please <button onClick={() => onNavigate("contact")} className="text-primary underline underline-offset-2 hover:text-primary/80">contact us</button> for permission.
      </p>
      <p>
        You may not republish full articles, scrape content for training machine learning models, or use this content for commercial purposes without written permission.
      </p>
      <h2>Information accuracy</h2>
      <p>
        We work hard to publish accurate, useful information. However, articles are provided for general informational purposes only and do not constitute professional advice. Always verify critical information — especially about money, health, or legal matters — with a qualified professional before acting on it.
      </p>
      <h2>External links</h2>
      <p>
        This site links to external websites we don&apos;t control. We&apos;re not responsible for the content or practices of those sites. Following an external link is at your own risk.
      </p>
      <h2>Affiliate disclosure</h2>
      <p>
        Some links on this site may be affiliate links. If you click one and make a purchase, we may earn a small commission at no additional cost to you. We only recommend products we genuinely think are useful. For full details, see our <button onClick={() => onNavigate("affiliate")} className="text-primary underline underline-offset-2 hover:text-primary/80">affiliate disclosure</button>.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, Rony Hossain shall not be liable for any direct, indirect, incidental, consequential, or special damages arising from your use of this site or its content.
      </p>
      <h2>Changes to these terms</h2>
      <p>
        We may update these terms from time to time. Material changes will be noted on this page with an updated &ldquo;last updated&rdquo; date. Continued use after changes constitutes acceptance.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms? Email <a href="mailto:ronyhossain16256@gmail.com">ronyhossain16256@gmail.com</a>.
      </p>
    </article>
  );
}

function CookiesContent({ onNavigate }: { onNavigate: (p: StaticPageKey) => void }) {
  return (
    <article className="article-prose">
      <p>
        This cookie policy explains how Rony Hossain (&ldquo;we&rdquo;, &ldquo;us&rdquo;) uses cookies and similar technologies on this website. It complements our <button onClick={() => onNavigate("privacy")} className="text-primary underline underline-offset-2 hover:text-primary/80">privacy policy</button>, which explains how we handle personal data more broadly.
      </p>
      <h2>What is a cookie?</h2>
      <p>
        A cookie is a small text file stored on your device when you visit a website. Cookies allow the site to remember your actions and preferences over time, so you don&apos;t have to re-enter information on every visit.
      </p>
      <h2>Types of cookies we use</h2>
      <h3>Essential cookies</h3>
      <p>
        These are necessary for the website to function. They enable core features like keeping you signed in to the admin area and remembering your theme (light/dark) preference. The site cannot work properly without these.
      </p>
      <h3>Analytics cookies</h3>
      <p>
        We use anonymized analytics to understand which articles are read most, where visitors come from, and which devices they use. This data is aggregated and doesn&apos;t identify you personally. We use it to decide what to write next.
      </p>
      <h3>Advertising cookies (Google AdSense)</h3>
      <p>
        Google AdSense uses cookies to serve ads based on your prior visits to this and other websites. AdSense partners may also use cookies. These cookies allow Google to show you ads that are more relevant to your interests, and to limit how often you see the same ad. You can opt out of personalized advertising at <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google&apos;s Ads Settings</a>.
      </p>
      <h3>Affiliate cookies</h3>
      <p>
        Some links on this site are affiliate links. If you click one and make a purchase, the merchant may set a cookie to track that the sale came from this site. This is how we get credited for the referral. See our <button onClick={() => onNavigate("affiliate")} className="text-primary underline underline-offset-2 hover:text-primary/80">affiliate disclosure</button> for more.
      </p>
      <h2>Managing cookies</h2>
      <p>
        You can control or delete cookies through your browser settings. Most browsers let you block all cookies, accept only first-party cookies, or delete cookies when you close the browser. Note that blocking all cookies may break some features of this site — for example, you won&apos;t be able to stay signed in to the admin area.
      </p>
      <ul>
        <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">Chrome cookie settings</a></li>
        <li><a href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer" target="_blank" rel="noopener noreferrer">Firefox cookie settings</a></li>
        <li><a href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac" target="_blank" rel="noopener noreferrer">Safari cookie settings</a></li>
        <li><a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer">Edge cookie settings</a></li>
      </ul>
      <h2>Third-party cookies</h2>
      <p>
        We don&apos;t control third-party cookies (set by Google AdSense, affiliate merchants, or analytics providers). Their cookie practices are governed by their own privacy policies. We&apos;ve linked to the most relevant ones above.
      </p>
      <h2>Changes to this policy</h2>
      <p>
        If we add new cookies or change how we use existing ones, we&apos;ll update this page and the &ldquo;last updated&rdquo; date. Continued use after changes constitutes acceptance.
      </p>
    </article>
  );
}

function AffiliateContent({ onNavigate }: { onNavigate: (p: StaticPageKey) => void }) {
  return (
    <article className="article-prose">
      <p>
        This disclosure explains how this site earns revenue through affiliate links. It&apos;s required by the Federal Trade Commission (FTC) and by affiliate programs like Amazon Associates. We&apos;re committed to being transparent — you should always know when a link earns us money.
      </p>
      <h2>What is an affiliate link?</h2>
      <p>
        An affiliate link is a special URL that tracks referrals. If you click one and buy something, the merchant pays us a small commission — at no extra cost to you. The price you pay is the same whether or not you use our link.
      </p>
      <h2>Which links are affiliate links?</h2>
      <p>
        Not every external link on this site is an affiliate link. When a link is an affiliate link, we&apos;ll mark it clearly — typically with a small note next to or under the link, like &ldquo;(affiliate)&rdquo; or &ldquo;(we may earn a commission)&rdquo;. If we forget to mark one and you&apos;re unsure, assume it&apos;s an affiliate link and feel free to <button onClick={() => onNavigate("contact")} className="text-primary underline underline-offset-2 hover:text-primary/80">ask us</button>.
      </p>
      <h2>How it affects editorial content</h2>
      <p>
        It doesn&apos;t. Affiliate relationships never influence what we write or which products we recommend. We only link to products we genuinely think are useful — if a product is bad, no amount of commission would make us recommend it, because our reputation is worth more than any single commission.
      </p>
      <h2>Amazon Associates</h2>
      <p>
        As an Amazon Associate, we earn from qualifying purchases. This means if you click an Amazon affiliate link on this site and make a purchase, we may earn a small commission. Amazon&apos;s affiliate program is the most common one we use, but we may participate in others.
      </p>
      <h2>Other affiliate programs</h2>
      <p>
        We may participate in affiliate programs from other companies (software tools, courses, gear, etc.). Each program has its own terms, but the principle is the same: we earn a commission if you buy through our link, at no extra cost to you.
      </p>
      <h2>Your cost</h2>
      <p>
        Using our affiliate links never increases the price you pay. Commissions come out of the merchant&apos;s margin, not your pocket. If you ever see a price difference, it&apos;s a coincidence — not the affiliate link.
      </p>
      <h2>Using affiliate links</h2>
      <p>
        You&apos;re never obligated to use our affiliate links. If you&apos;d prefer not to, you can search for the product directly on the merchant&apos;s site. We won&apos;t be offended — we&apos;d rather you get the right product than click our link.
      </p>
      <h2>Advertising</h2>
      <p>
        In addition to affiliate links, we may display ads through Google AdSense. Ad revenue is separate from affiliate revenue and is governed by our <button onClick={() => onNavigate("privacy")} className="text-primary underline underline-offset-2 hover:text-primary/80">privacy policy</button> and <button onClick={() => onNavigate("cookies")} className="text-primary underline underline-offset-2 hover:text-primary/80">cookie policy</button>.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about our affiliate relationships? Email <a href="mailto:ronyhossain16256@gmail.com">ronyhossain16256@gmail.com</a>.
      </p>
    </article>
  );
}
