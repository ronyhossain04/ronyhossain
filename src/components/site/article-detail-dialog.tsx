"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Clock, Calendar, Share2, Twitter, Facebook, Link2, ChevronRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { ArticleCard } from "./article-card";
import type { ArticleCardData } from "./article-card";
import { buildArticleToc, createHeadingIdGenerator } from "@/lib/article-headings";

type FullArticle = {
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.seoDescription || article.excerpt,
    image: article.coverImage ? [article.coverImage] : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: { "@type": "Person", name: article.authorName || "Rony Hossain" },
    publisher: {
      "@type": "Organization",
      name: "Rony Hossain",
      logo: { "@type": "ImageObject", url: "/logo.svg" },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: article.tags,
    articleSection: article.category?.name,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}

export function ArticleDetailDialog({
  slug,
  onClose,
  onOpenRelated,
}: {
  slug: string | null;
  onClose: () => void;
  onOpenRelated: (slug: string) => void;
}) {
  const [article, setArticle] = useState<FullArticle | null>(null);
  const [related, setRelated] = useState<Related[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeHeading, setActiveHeading] = useState<string>("");

  useEffect(() => {
    if (!slug) {
      setArticle(null); // eslint-disable-line react-hooks/set-state-in-effect
      setRelated([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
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
  }, [slug]);

  // Scroll-spy for the TOC
  useEffect(() => {
    if (!article) return;
    const container = document.getElementById("article-scroll-area");
    if (!container) return;
    const headings = container.querySelectorAll("h2, h3");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeading(entry.target.id);
          }
        }
      },
      { root: container, rootMargin: "-10% 0px -80% 0px", threshold: 0 }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [article]);

  const toc = useMemo(() => (article ? buildArticleToc(article.content) : []), [article]);

  const share = async () => {
    const url = `${window.location.origin}/articles/${article?.slug}`;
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

  const nextHeadingId = createHeadingIdGenerator();

  return (
    <Dialog open={!!slug} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl w-[95vw] h-[92vh] p-0 gap-0 overflow-hidden">
        {loading && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        )}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3 p-8 text-center">
            <p className="text-lg font-medium">{error}</p>
            <p className="text-sm text-muted-foreground">This article may have been unpublished.</p>
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        )}
        {article && !loading && (
          <>
            <DialogTitle asChild>
              <h1 className="sr-only">{article.title}</h1>
            </DialogTitle>
            <DialogDescription className="sr-only">
              {article.seoDescription || article.excerpt}
            </DialogDescription>
            <BlogPostingJsonLd article={article} url={`/articles/${article.slug}`} />
            <ScrollArea id="article-scroll-area" className="h-full">
              <div className="flex flex-col">
                {/* Cover */}
                {article.coverImage && (
                  <div className="relative aspect-[16/9] md:aspect-[21/9] w-full bg-muted">
                    <Image
                      src={article.coverImage}
                      alt={article.imageAlt || article.title}
                      fill
                      sizes="100vw"
                      priority
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="container max-w-4xl mx-auto px-4 md:px-6 pt-8 pb-4">
                  {/* Breadcrumb */}
                  <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4" aria-label="Breadcrumb">
                    <a href="/" className="hover:text-foreground">Home</a>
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

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        {article.authorName?.[0] || "R"}
                      </span>
                      <span className="font-medium text-foreground">{article.authorName}</span>
                    </span>
                    {article.publishedAt && (
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3.5" /> {format(new Date(article.publishedAt), "MMM d, yyyy")}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" /> {article.readMinutes} min read
                    </span>
                    <Button variant="ghost" size="sm" className="ml-auto gap-1.5 h-8" onClick={share}>
                      <Share2 className="size-3.5" /> Share
                    </Button>
                  </div>

                  {/* Share buttons */}
                  <div className="flex items-center gap-2 mb-6">
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(`${typeof window !== "undefined" ? window.location.origin : ""}/articles/${article.slug}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="size-8 flex items-center justify-center rounded-full border hover:bg-accent transition-colors"
                      aria-label="Share on Twitter"
                    >
                      <Twitter className="size-4" />
                    </a>
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${typeof window !== "undefined" ? window.location.origin : ""}/articles/${article.slug}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="size-8 flex items-center justify-center rounded-full border hover:bg-accent transition-colors"
                      aria-label="Share on Facebook"
                    >
                      <Facebook className="size-4" />
                    </a>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 h-8"
                      onClick={async () => {
                        await navigator.clipboard.writeText(`${window.location.origin}/articles/${article.slug}`);
                        toast.success("Link copied");
                      }}
                    >
                      <Link2 className="size-3.5" /> Copy link
                    </Button>
                  </div>

                  <Separator className="mb-8" />
                </div>

                {/* Body + TOC */}
                <div className="container max-w-6xl mx-auto px-4 md:px-6 pb-12">
                  <div className="grid lg:grid-cols-[1fr_220px] gap-10">
                    {/* TOC (desktop) */}
                    {toc.length > 1 && (
                      <aside className="hidden lg:block order-2">
                        <div className="sticky top-4">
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
                        </div>
                      </aside>
                    )}

                    <div className="order-1 min-w-0">
                      <article className="article-prose">
                        <ReactMarkdown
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
                          }}
                        >
                          {article.content}
                        </ReactMarkdown>
                      </article>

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
                    </div>
                  </div>

                  {/* Related */}
                  {related.length > 0 && (
                    <div className="mt-16 pt-10 border-t border-border/60">
                      <h2 className="font-serif text-2xl font-bold mb-6">Related articles</h2>
                      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((r) => (
                          <ArticleCard key={r.id} article={r} onOpen={(s) => onOpenRelated(s)} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
