"use client";

import { ArticleCard, type ArticleCardData } from "./article-card";

export function ArticleGrid({
  articles,
  onOpen,
  emptyMessage = "No articles yet — check back soon.",
}: {
  articles: ArticleCardData[];
  onOpen: (slug: string) => void;
  emptyMessage?: string;
}) {
  if (articles.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-lg font-medium">{emptyMessage}</p>
        <p className="text-sm mt-1">Try a different category or search term.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => (
        <ArticleCard key={a.id} article={a} onOpen={onOpen} />
      ))}
    </div>
  );
}
