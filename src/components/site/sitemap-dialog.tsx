"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FolderTree, FileText, Loader2, Clock, ArrowUpRight, Search } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import type { CategoryData } from "@/components/site/category-nav";
import type { ArticleCardData } from "@/components/site/article-card";

export function SitemapDialog({
  open,
  onOpenChange,
  onOpenArticle,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onOpenArticle: (slug: string) => void;
}) {
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [articles, setArticles] = useState<ArticleCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/articles?limit=200").then((r) => r.json()),
    ]).then(([c, a]) => {
      setCategories(c.categories || []);
      setArticles(a.articles || []);
      setLoading(false);
    });
  }, [open]);

  const filteredArticles = filter.trim()
    ? articles.filter(
        (a) =>
          a.title.toLowerCase().includes(filter.toLowerCase()) ||
          a.excerpt.toLowerCase().includes(filter.toLowerCase()) ||
          (a.tags || "").toLowerCase().includes(filter.toLowerCase())
      )
    : articles;

  const grouped = categories
    .map((c) => ({
      category: c,
      items: filteredArticles.filter((a) => a.category?.slug === c.slug),
    }))
    .filter((g) => g.items.length > 0);

  const uncategorized = filteredArticles.filter((a) => !a.category);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] h-[88vh] p-0 gap-0 overflow-hidden">
        <DialogTitle className="sr-only">Sitemap — all articles by category</DialogTitle>
        <DialogDescription className="sr-only">
          A complete index of every published article, organized by category.
        </DialogDescription>

        {/* Header */}
        <div className="border-b p-5 md:p-6 bg-gradient-to-b from-accent/40 to-background">
          <div className="flex items-center gap-2 mb-2">
            <FolderTree className="size-5 text-primary" />
            <h2 className="font-serif text-2xl font-bold tracking-tight">Sitemap</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            A complete index of every published article, organized by category. {articles.length} articles across {categories.length} categories.
          </p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter articles by title, tag, or keyword..."
              className="pl-9 h-10"
            />
          </div>
        </div>

        <ScrollArea className="h-[calc(88vh-180px)]">
          <div className="p-5 md:p-6">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : grouped.length === 0 && uncategorized.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <FileText className="size-8 mx-auto mb-2 opacity-50" />
                <p className="font-medium">No articles found</p>
                <p className="text-sm">Try a different filter.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Quick jump */}
                {!filter && grouped.length > 1 && (
                  <div className="flex flex-wrap gap-2 pb-4">
                    {grouped.map((g) => (
                      <a
                        key={g.category.id}
                        href={`#sitemap-cat-${g.category.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const el = document.getElementById(`sitemap-cat-${g.category.slug}`);
                          el?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 hover:bg-accent/60 transition-colors text-sm"
                      >
                        <span className="size-2 rounded-full" style={{ backgroundColor: g.category.color || "var(--primary)" }} />
                        {g.category.name}
                        <span className="text-xs text-muted-foreground tabular-nums">{g.items.length}</span>
                      </a>
                    ))}
                  </div>
                )}

                {/* Groups */}
                {grouped.map((g) => (
                  <section key={g.category.id} id={`sitemap-cat-${g.category.slug}`} className="scroll-mt-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="size-3 rounded-full" style={{ backgroundColor: g.category.color || "var(--primary)" }} />
                      <h3 className="font-serif text-xl font-bold tracking-tight">{g.category.name}</h3>
                      <Badge variant="outline" className="font-normal tabular-nums">
                        {g.items.length} article{g.items.length === 1 ? "" : "s"}
                      </Badge>
                    </div>
                    {g.category.description && (
                      <p className="text-sm text-muted-foreground mb-4">{g.category.description}</p>
                    )}
                    <div className="grid sm:grid-cols-2 gap-2">
                      {g.items.map((a) => (
                        <Link
                          key={a.id}
                          href={`/articles/${encodeURIComponent(a.slug)}`}
                          onClick={(event) => {
                            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                              event.preventDefault();
                              onOpenArticle(a.slug);
                              onOpenChange(false);
                            }
                          }}
                          className="group flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:border-border hover:bg-accent/40 transition-all text-left"
                        >
                          <FileText className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                              {a.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              {a.publishedAt && <span>{format(new Date(a.publishedAt), "MMM d, yyyy")}</span>}
                              <span className="size-1 rounded-full bg-muted-foreground/40" />
                              <span className="flex items-center gap-0.5">
                                <Clock className="size-3" /> {a.readMinutes}m
                              </span>
                            </div>
                          </div>
                          <ArrowUpRight className="size-3.5 text-muted-foreground/50 group-hover:text-primary transition-colors shrink-0 mt-1" />
                        </Link>
                      ))}
                    </div>
                    <Separator className="mt-6" />
                  </section>
                ))}

                {/* Uncategorized */}
                {uncategorized.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-3">
                      <FolderTree className="size-4 text-muted-foreground" />
                      <h3 className="font-serif text-xl font-bold tracking-tight">Uncategorized</h3>
                      <Badge variant="outline" className="font-normal tabular-nums">{uncategorized.length}</Badge>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {uncategorized.map((a) => (
                        <Link
                          key={a.id}
                          href={`/articles/${encodeURIComponent(a.slug)}`}
                          onClick={(event) => {
                            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                              event.preventDefault();
                              onOpenArticle(a.slug);
                              onOpenChange(false);
                            }
                          }}
                          className="group flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:border-border hover:bg-accent/40 transition-all text-left"
                        >
                          <FileText className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">{a.title}</p>
                            {a.publishedAt && <p className="text-xs text-muted-foreground mt-1">{format(new Date(a.publishedAt), "MMM d, yyyy")}</p>}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer of dialog */}
        <div className="border-t p-4 bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
          <span>XML sitemap available at <code className="px-1 py-0.5 rounded bg-muted font-mono text-[11px]">/sitemap.xml</code></span>
          <span>robots.txt at <code className="px-1 py-0.5 rounded bg-muted font-mono text-[11px]">/robots.txt</code></span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
