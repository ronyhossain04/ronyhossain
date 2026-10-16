"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Calendar, ArrowLeft, Send, Save, X, Eye, ChevronRight, Sparkles } from "lucide-react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import type { CategoryData } from "@/components/site/category-nav";
import { buildArticleToc, createHeadingIdGenerator } from "@/lib/article-headings";

export type PreviewData = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  imageAlt: string;
  tags: string;
  focusKeyword: string;
  seoTitle: string;
  seoDescription: string;
  authorName: string;
  readMinutes: number;
  featured: boolean;
  status: string;
  category: CategoryData | null;
};

export function ArticlePreviewFull({
  data,
  onClose,
  onPublish,
  onSaveDraft,
}: {
  data: PreviewData | null;
  onClose: () => void;
  onPublish: () => void;
  onSaveDraft: () => void;
}) {
  const [activeHeading, setActiveHeading] = useState("");

  useEffect(() => {
    if (data) {
      // Lock body scroll
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [data]);

  // Scroll-spy for TOC
  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => {
      const headings = document.querySelectorAll("#preview-content h2, #preview-content h3");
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
  }, [data]);

  const toc = useMemo(() => (data ? buildArticleToc(data.content) : []), [data]);
  const wordCount = data ? data.content.trim().split(/\s+/).filter(Boolean).length : 0;

  if (!data) return null;

  const nextHeadingId = createHeadingIdGenerator();
  const cat = data.category;
  const isPublished = data.status === "PUBLISHED";

  return (
    <div className="fixed inset-0 z-[100] bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="sm" onClick={onClose} className="gap-2 shrink-0">
            <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Back to edit</span>
            <span className="sm:hidden">Edit</span>
          </Button>
          <div className="min-w-0 hidden md:block">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 gap-1">
                <Eye className="size-2.5" /> PREVIEW
              </Badge>
              <span className="text-xs text-muted-foreground truncate">{data.title || "Untitled"}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={onSaveDraft} className="gap-2">
            <Save className="size-4" /> <span className="hidden sm:inline">Save draft</span>
          </Button>
          <Button size="sm" onClick={onPublish} className="gap-2">
            <Send className="size-4" />
            {isPublished ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      {/* Scrollable content — matches public article page exactly */}
      <ScrollArea className="h-[calc(100vh-57px)]">
        <div className="site-shell">
          {/* Cover image — full width hero */}
          {data.coverImage ? (
            <div className="relative w-full aspect-[16/9] md:aspect-[21/9] bg-muted overflow-hidden">
              <img
                src={data.coverImage}
                alt={data.imageAlt || data.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 md:p-10">
                <div className="container max-w-4xl mx-auto">
                  <nav className="flex items-center gap-1.5 text-xs text-white/80 mb-3" aria-label="Breadcrumb">
                    <span>Home</span>
                    <ChevronRight className="size-3" />
                    {cat && (
                      <>
                        <span>{cat.name}</span>
                        <ChevronRight className="size-3" />
                      </>
                    )}
                    <span className="text-white line-clamp-1">{data.title}</span>
                  </nav>
                  {cat && (
                    <Badge
                      variant="secondary"
                      className="mb-3 backdrop-blur-md"
                      style={cat.color ? { backgroundColor: `${cat.color}40`, color: "#fff", borderColor: `${cat.color}80` } : undefined}
                    >
                      {cat.name}
                    </Badge>
                  )}
                  <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] tracking-tight text-white mb-3">
                    {data.title || "Untitled"}
                  </h1>
                  <p className="text-base md:text-lg text-white/90 leading-relaxed line-clamp-2 max-w-3xl">
                    {data.excerpt}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="container max-w-6xl mx-auto px-4 md:px-6">
            {/* If no cover image, show title here */}
            {!data.coverImage && (
              <div className="pt-8 pb-4">
                {cat && (
                  <Badge
                    variant="secondary"
                    className="mb-3"
                    style={cat.color ? { backgroundColor: `${cat.color}20`, color: cat.color, borderColor: `${cat.color}40` } : undefined}
                  >
                    {cat.name}
                  </Badge>
                )}
                <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] tracking-tight mb-4">
                  {data.title || "Untitled"}
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed mb-5">
                  {data.excerpt}
                </p>
              </div>
            )}

            {/* Author meta + share */}
            <div className="flex flex-wrap items-center gap-4 py-5 border-b border-border/60">
              <span className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  {data.authorName?.[0] || "R"}
                </span>
                <span className="flex flex-col">
                  <span className="font-medium text-sm">{data.authorName || "Rony Hossain"}</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="size-3" /> {format(new Date(), "MMMM d, yyyy")}
                  </span>
                </span>
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="size-3.5" /> {data.readMinutes || Math.max(1, Math.ceil(wordCount / 220))} min read
              </span>
              {data.featured && (
                <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 ml-auto">
                  <Sparkles className="size-3 mr-1" /> Featured
                </Badge>
              )}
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
                  </div>
                </aside>
              )}

              <div className="order-1 min-w-0">
                <article className="article-prose" id="preview-content">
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
                      a: ({ href, children }) => {
                        if (href && (href.startsWith("javascript:") || href.startsWith("data:"))) {
                          return <span>{children}</span>;
                        }
                        return <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}>{children}</a>;
                      },
                    }}
                  >
                    {data.content}
                  </ReactMarkdown>
                </article>

                {/* Tags */}
                {data.tags && (
                  <div className="mt-10 pt-6 border-t border-border/60">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {data.tags.split(",").map((t, i) => (
                        <Badge key={i} variant="outline" className="font-normal">#{t.trim()}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* SEO info (preview only) */}
                <div className="mt-10 pt-6 border-t border-border/60">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">SEO Summary</p>
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Focus keyword</p>
                      <p className="font-medium">{data.focusKeyword || "— (not set)"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Word count / Read time</p>
                      <p className="font-medium">{wordCount} words · {data.readMinutes || Math.max(1, Math.ceil(wordCount / 220))} min</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground mb-1">SEO title ({(data.seoTitle || data.title).length}/60)</p>
                      <p className="font-medium line-clamp-1">{data.seoTitle || data.title}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground mb-1">SEO description ({(data.seoDescription || data.excerpt).length}/160)</p>
                      <p className="font-medium line-clamp-2">{data.seoDescription || data.excerpt}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom action bar */}
          <div className="sticky bottom-0 z-10 bg-background/95 backdrop-blur-md border-t px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground hidden sm:block">
              This is a preview — your article is not published yet.
            </p>
            <div className="flex items-center gap-2 ml-auto">
              <Button variant="outline" size="sm" onClick={onClose} className="gap-2">
                <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Back to edit</span>
                <span className="sm:hidden">Edit</span>
              </Button>
              <Button variant="outline" size="sm" onClick={onSaveDraft} className="gap-2">
                <Save className="size-4" /> <span className="hidden sm:inline">Save draft</span>
              </Button>
              <Button size="sm" onClick={onPublish} className="gap-2">
                <Send className="size-4" />
                {isPublished ? "Update article" : "Publish article"}
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
