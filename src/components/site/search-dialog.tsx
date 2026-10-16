"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, X, Loader2, SearchX } from "lucide-react";
import { ArticleCard, type ArticleCardData } from "./article-card";
import { ScrollArea } from "@/components/ui/scroll-area";

export function SearchDialog({
  open,
  onOpenChange,
  initialQuery,
  onOpenArticle,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initialQuery: string;
  onOpenArticle: (slug: string) => void;
}) {
  const [q, setQ] = useState(initialQuery);
  const [results, setResults] = useState<ArticleCardData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) setQ(initialQuery);
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open) return;
    if (!q.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/articles?q=${encodeURIComponent(q)}&limit=20`)
        .then((r) => r.json())
        .then((data) => setResults(data.articles || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [q, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl w-[95vw] h-[80vh] p-0 gap-0 overflow-hidden">
        <DialogTitle className="sr-only">Search articles</DialogTitle>
        <DialogDescription className="sr-only">
          Search across article titles, excerpts, and full text.
        </DialogDescription>
        <div className="border-b p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search articles, topics, or keywords..."
              className="pl-10 pr-10 h-11 text-base"
            />
            {q && (
              <button
                onClick={() => setQ("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
        <ScrollArea className="h-[calc(80vh-72px)]">
          <div className="p-4">
            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            )}
            {!loading && !q.trim() && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-base font-medium mb-1">Start typing to search</p>
                <p className="text-sm">Search across article titles, excerpts, and full text.</p>
              </div>
            )}
            {!loading && q.trim() && results.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <SearchX className="size-8 mx-auto mb-2 opacity-50" />
                <p className="text-base font-medium mb-1">No results for &ldquo;{q}&rdquo;</p>
                <p className="text-sm">Try a different keyword or browse by category.</p>
              </div>
            )}
            {!loading && results.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">{results.length} result{results.length === 1 ? "" : "s"}</p>
                {results.map((a) => (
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
                    className="w-full text-left p-3 rounded-lg hover:bg-accent/60 transition-colors flex gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-serif font-semibold text-sm line-clamp-1">{a.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{a.excerpt}</p>
                      {a.category && (
                        <span className="text-[11px] font-medium uppercase tracking-wide mt-1 inline-block" style={{ color: a.category.color || undefined }}>
                          {a.category.name}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
