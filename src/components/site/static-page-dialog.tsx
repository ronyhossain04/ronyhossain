"use client";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export type StaticPageKey = "about" | "contact" | "privacy" | "terms" | null;

export function StaticPageDialog({
  page,
  onClose,
}: {
  page: StaticPageKey;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!page} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl w-[95vw] h-[85vh] p-0 gap-0 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-6 md:p-10">
            {page === "about" && <AboutContent />}
            {page === "contact" && <ContactContent />}
            {page === "privacy" && <PrivacyContent />}
            {page === "terms" && <TermsContent />}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function AboutContent() {
  return (
    <article>
      <DialogTitle asChild><h1 className="font-serif text-3xl font-bold mb-2">About Rony Hossain</h1></DialogTitle>
      <DialogDescription className="text-base mb-6">Writer, builder, and lifelong learner.</DialogDescription>
      <div className="article-prose">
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
          This site is supported by ads and, eventually, affiliate links and a newsletter. The goal is to keep the writing free and the editorial process independent. If that model fails, I&apos;ll find another one. What I won&apos;t do is trade quality for short-term revenue.
        </p>
        <p>
          Thanks for reading. If you have a question, a topic suggestion, or just want to say hello, the <a href="#" onClick={(e) => { e.preventDefault(); }}>contact page</a> is the easiest way to reach me.
        </p>
      </div>
    </article>
  );
}

function ContactContent() {
  return (
    <article>
      <DialogTitle asChild><h1 className="font-serif text-3xl font-bold mb-2">Get in touch</h1></DialogTitle>
      <DialogDescription className="text-base mb-6">Topic suggestions, corrections, or just hello.</DialogDescription>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="article-prose">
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
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("Message sent! I'll be in touch.");
            (e.target as HTMLFormElement).reset();
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="c-name" className="mb-1.5">Name</Label>
            <Input id="c-name" required placeholder="Your name" />
          </div>
          <div>
            <Label htmlFor="c-email" className="mb-1.5">Email</Label>
            <Input id="c-email" type="email" required placeholder="you@example.com" />
          </div>
          <div>
            <Label htmlFor="c-subject" className="mb-1.5">Subject</Label>
            <Input id="c-subject" required placeholder="What's this about?" />
          </div>
          <div>
            <Label htmlFor="c-msg" className="mb-1.5">Message</Label>
            <Textarea id="c-msg" required rows={5} placeholder="Tell me more..." />
          </div>
          <Button type="submit" className="w-full">Send message</Button>
        </form>
      </div>
    </article>
  );
}

function PrivacyContent() {
  return (
    <article>
      <DialogTitle asChild><h1 className="font-serif text-3xl font-bold mb-2">Privacy Policy</h1></DialogTitle>
      <DialogDescription className="text-base mb-6">Last updated: October 2026</DialogDescription>
      <div className="article-prose">
        <p>
          This policy describes what we collect, why we collect it, and what you can do about it. We wrote it to be readable, not to hide anything. If anything is unclear, please <a href="#">contact us</a>.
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
          We use Google AdSense to display ads. AdSense and its partners may use cookies to serve ads based on your prior visits to this and other websites. You can opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google&apos;s Ads Settings</a>.
        </p>
        <p>
          We do not sell your personal data. We do not share your data with third parties for purposes other than the core operations of this site (analytics, advertising, email delivery).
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
      </div>
    </article>
  );
}

function TermsContent() {
  return (
    <article>
      <DialogTitle asChild><h1 className="font-serif text-3xl font-bold mb-2">Terms of Use</h1></DialogTitle>
      <DialogDescription className="text-base mb-6">Last updated: October 2026</DialogDescription>
      <div className="article-prose">
        <p>
          By accessing this website, you agree to these terms. They&apos;re written in plain English because we believe legal documents should be readable.
        </p>
        <h2>Your use of the content</h2>
        <p>
          All articles on this site are © Rony Hossain. You may share excerpts (up to 100 words) with a link back to the original article. For longer excerpts or republication, please <a href="#">contact us</a> for permission.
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
          Some links on this site may be affiliate links. If you click one and make a purchase, we may earn a small commission at no additional cost to you. We only recommend products we genuinely think are useful. Affiliate links do not influence editorial content.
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
      </div>
    </article>
  );
}
