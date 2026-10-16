"use client";

import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { ArticleCard, type ArticleCardData } from "./article-card";

export function CategorySection({
  id,
  name,
  description,
  color,
  articles,
  onOpen,
  onSeeAll,
}: {
  id: string;
  name: string;
  description?: string | null;
  color: string | null;
  articles: ArticleCardData[];
  onOpen: (slug: string) => void;
  onSeeAll: () => void;
}) {
  if (articles.length === 0) return null;
  return (
    <section id={id} className="scroll-mt-20">
      <div className="flex items-end justify-between mb-6 gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="size-2 rounded-full" style={{ backgroundColor: color || "var(--primary)" }} />
            <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight">{name}</h2>
          </div>
          {description && (
            <p className="text-sm text-muted-foreground line-clamp-1">{description}</p>
          )}
        </div>
        <button
          onClick={onSeeAll}
          className="shrink-0 text-sm font-medium text-primary hover:underline flex items-center gap-1"
        >
          View all <ArrowRight className="size-3.5" />
        </button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 3).map((a) => (
          <ArticleCard key={a.id} article={a} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
