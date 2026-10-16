"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Clock, Calendar, Share2, Twitter, Facebook, Link2, ChevronRight, Loader2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { toast } from "sonner";
import { ArticleCard } from "./article-card";
import type { ArticleCardData } from "./article-card";
import { buildArticleToc, createHeadingIdGenerator } from "@/lib/article-headings";
import { SITE_URL } from "@/lib/site-config";

export type FullArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  imageAlt: string | null;
  tags: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  readMinutes: number;
  authorName: string;
  publishedAt: string | null;
  updatedAt: string | null;
  category: { name: string; slug: string; color: string | null; description: string | null } | null;
};

type Related = ArticleCardData;

function BlogPostingJsonLd({ article, url }: { article: FullArticle; url: string }) {
  const image = article.coverImage
    ? new URL(article.coverImage, SITE_URL).toString()
    : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.seoDescription || article.excerpt,
    image: image ? [image] : undefined,
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(article.updatedAt || article.publishedAt
      ? { dateModified: article.updatedAt || article.publishedAt }
      : {}),
    author: { "@type": "Person", name: article.authorName || "Rony Hossain" },
    publisher: {
      "@type": "Organization",
      name: "Rony Hossain",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.svg` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(article.tags ? { keywords: article.tags } : {}),
    ...(article.category?.name ? { articleSection: article.category.name } : {}),
  };
  const serialized = JSON.stringify(jsonLd)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialized }} />;
}

export function ArticleDetailPage({
  slug,
  initialArticle,
  initialRelated,
  onBack,
  onOpenArticle,
}: {
  slug: string;
  initialArticle?: FullArticle;
  initialRelated?: Related[];
  onBack: () => void;
  onOpenArticle: (slug: string) => void;
}) {
  const [article, setArticle] = useState<FullArticle | null>(initialArticle || null);
  const [related, setRelated] = useState<Related[]>(initialRelated || []);
  const [loading, setLoading] = useState(!initialArticle);
  const [error, setError] = useState<string | null>(null);
  const [activeHeading, setActiveHeading] = useState("");

  // Scroll to top whenever slug changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [slug]);

  // Fetch article
  useEffect(() => {
    if (initialArticle?.slug === slug) return;

    let cancelled = false;
    setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
    setError(null);
    fetch(`/api/articles/${slug}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Article not found");
        return r.json();
      })
      .then((data) => {
        if (cancelled) return;
        setArticle(data.article);
        setRelated(data.related || []);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message || "Failed to load article");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, initialArticle, initialRelated]);

  // Scroll-spy for the TOC
  useEffect(() => {
    if (!article) return;
    // Wait for DOM to render
    const t = setTimeout(() => {
      const headings = document.querySelectorAll("article.article-prose h2, article.article-prose h3");
      if (headings.length === 0) return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveHeading(entry.target.id);
            }
          }
        },
        { rootMargin: "-10% 0px -80% 0px", threshold: 0 }
      );
      headings.forEach((h) => observer.observe(h));
      return () => observer.disconnect();
    }, 200);
    return () => clearTimeout(t);
  }, [article]);

  const toc = useMemo(() => (article ? buildArticleToc(article.content) : []), [article]);

  const share = async () => {
    const url = `${SITE_URL}/articles/${article?.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: article?.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch {
      // user dismissed share
    }
  };

  const shareUrl = article ? `${SITE_URL}/articles/${article.slug}` : "";

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-center px-4">
        <p className="text-lg font-medium">{error || "Article not found"}</p>
        <p className="text-sm text-muted-foreground">This article may have been unpublished or moved.</p>
        <Button variant="outline" onClick={onBack} className="gap-2">
          <ArrowLeft className="size-4" /> Back to articles
        </Button>
      </div>
    );
  }

  const nextHeadingId = createHeadingIdGenerator();

  return (
    <>
      <BlogPostingJsonLd article={article} url={`${SITE_URL}/articles/${article.slug}`} />

      {/* Cover image — full width hero */}
      {article.coverImage && (
        <div className="relative w-full aspect-[16/9] md:aspect-[21/9] bg-muted overflow-hidden">
          <Image
            src={article.coverImage}
            alt={article.imageAlt || article.title}
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          {/* Title overlay on image */}
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-10">
            <div className="container max-w-4xl mx-auto">
              <nav className="flex items-center gap-1.5 text-xs text-white/80 mb-3" aria-label="Breadcrumb">
                <button onClick={onBack} className="hover:text-white">Home</button>
                <ChevronRight className="size-3" />
                {article.category && (
                  <>
                    <span className="hover:text-white">{article.category.name}</span>
                    <ChevronRight className="size-3" />
                  </>
                )}
                <span className="text-white line-clamp-1">{article.title}</span>
              </nav>
              {article.category && (
                <Badge
                  variant="secondary"
                  className="mb-3 backdrop-blur-md"
                  style={article.category.color ? { backgroundColor: `${article.category.color}40`, color: "#fff", borderColor: `${article.category.color}80` } : undefined}
                >
                  {article.category.name}
                </Badge>
              )}
              <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] tracking-tight text-white mb-3">
                {article.title}
              </h1>
              <p className="text-base md:text-lg text-white/90 leading-relaxed line-clamp-2 max-w-3xl">
                {article.excerpt}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="container max-w-6xl mx-auto px-4 md:px-6">
        {/* Back button (if no cover) */}
        {!article.coverImage && (
          <div className="pt-6">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 mb-4">
              <ArrowLeft className="size-4" /> Back to articles
            </Button>
          </div>
        )}

        {/* Title section (only if no cover, since cover shows title) */}
        {!article.coverImage && (
          <div className="pt-6 pb-4">
            <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3" aria-label="Breadcrumb">
              <button onClick={onBack} className="hover:text-foreground">Home</button>
              <ChevronRight className="size-3" />
              {article.category && (
                <>
                  <span className="hover:text-foreground">{article.category.name}</span>
                  <ChevronRight className="size-3" />
                </>
              )}
              <span className="text-foreground line-clamp-1">{article.title}</span>
            </nav>
            {article.category && (
              <Badge
                variant="secondary"
                className="mb-3"
                style={article.category.color ? { backgroundColor: `${article.category.color}20`, color: article.category.color, borderColor: `${article.category.color}40` } : undefined}
              >
                {article.category.name}
              </Badge>
            )}
            <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] tracking-tight mb-4">
              {article.title}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-5">
              {article.excerpt}
            </p>
          </div>
        )}

        {/* Author meta + share */}
        <div className="flex flex-wrap items-center gap-4 py-5 border-b border-border/60">
          <span className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              {article.authorName?.[0] || "R"}
            </span>
            <span className="flex flex-col">
              <span className="font-medium text-sm">{article.authorName}</span>
              {article.publishedAt && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="size-3" /> {format(new Date(article.publishedAt), "MMMM d, yyyy")}
                </span>
              )}
            </span>
          </span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="size-3.5" /> {article.readMinutes} min read
          </span>
          <div className="ml-auto flex items-center gap-2">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="size-9 flex items-center justify-center rounded-full border hover:bg-accent transition-colors"
              aria-label="Share on Twitter"
            >
              <Twitter className="size-4" />
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="size-9 flex items-center justify-center rounded-full border hover:bg-accent transition-colors"
              aria-label="Share on Facebook"
            >
              <Facebook className="size-4" />
            </a>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={async () => {
                await navigator.clipboard.writeText(shareUrl);
                toast.success("Link copied");
              }}
            >
              <Link2 className="size-3.5" /> Copy link
            </Button>
            <Button variant="ghost" size="icon" className="size-9" onClick={share} aria-label="Share">
              <Share2 className="size-4" />
            </Button>
          </div>
        </div>

        {/* Body + TOC */}
        <div className="grid lg:grid-cols-[1fr_220px] gap-10 py-10">
          {/* TOC (desktop sidebar) */}
          {toc.length > 1 && (
            <aside className="hidden lg:block order-2">
              <div className="sticky top-24">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">On this page</p>
                <nav className="flex flex-col gap-1.5 border-l border-border/60 pl-3">
                  {toc.map((h, index) => (
                    <a
                      key={`${h.id}-${index}`}
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(h.id);
                        if (el) {
                          el.scrollIntoView({ behavior: "smooth", block: "start" });
                          setActiveHeading(h.id);
                        }
                      }}
                      className={`text-sm transition-colors hover:text-foreground ${
                        h.level === 3 ? "pl-3 text-xs" : ""
                      } ${activeHeading === h.id ? "text-primary font-medium" : "text-muted-foreground"}`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
                <Separator className="my-6" />
                <Button variant="ghost" size="sm" onClick={onBack} className="gap-2 w-full justify-start">
                  <ArrowLeft className="size-4" /> All articles
                </Button>
              </div>
            </aside>
          )}

          <div className="order-1 min-w-0">
            <article className="article-prose">
              <ReactMarkdown
                rehypePlugins={[rehypeSanitize]}
                components={{
                  h2: ({ children }) => {
                    const text = String(children);
                    const id = nextHeadingId(text);
                    return <h2 id={id}>{children}</h2>;
                  },
                  h3: ({ children }) => {
                    const text = String(children);
                    const id = nextHeadingId(text);
                    return <h3 id={id}>{children}</h3>;
                  },
                  // Sanitize links — block javascript: URLs
                  a: ({ href, children }) => {
                    if (href && (href.startsWith("javascript:") || href.startsWith("data:"))) {
                      return <span>{children}</span>;
                    }
                    const legacyArticleSlug = href?.match(
                      /^(?:https:\/\/ronyhossain\.online)?\/?#article\/(.+)$/
                    )?.[1];
                    if (legacyArticleSlug) {
                      return <a href={`/articles/${encodeURIComponent(legacyArticleSlug)}`}>{children}</a>;
                    }
                    return <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}>{children}</a>;
                  },
                }}
              >
                {article.content}
              </ReactMarkdown>
            </article>

            {/* Tags */}
            {article.tags && (
              <div className="mt-10 pt-6 border-t border-border/60">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {article.tags.split(",").map((t) => (
                    <Badge key={t} variant="outline" className="font-normal">#{t.trim()}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Back to articles (mobile) */}
            <div className="mt-10 pt-6 border-t border-border/60 lg:hidden">
              <Button variant="outline" onClick={onBack} className="gap-2">
                <ArrowLeft className="size-4" /> Back to all articles
              </Button>
            </div>
          </div>
        </div>

        {/* Related articles */}
        {related.length > 0 && (
          <section className="py-12 border-t border-border/60">
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-6">Related articles</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ArticleCard key={r.id} article={r} onOpen={onOpenArticle} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
