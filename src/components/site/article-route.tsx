"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { ArticleDetailPage, type FullArticle } from "./article-detail-page";
import { SearchDialog } from "./search-dialog";
import { SitemapDialog } from "./sitemap-dialog";
import type { ArticleCardData } from "./article-card";

export function ArticleRoute({
  article,
  related,
}: {
  article: FullArticle;
  related: ArticleCardData[];
}) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sitemapOpen, setSitemapOpen] = useState(false);

  const openArticle = (slug: string) => {
    router.push(`/articles/${encodeURIComponent(slug)}`);
  };

  return (
    <div className="site-shell">
      <SiteHeader
        onSearch={(query) => {
          setSearchQuery(query);
          setSearchOpen(true);
        }}
        onNavigateCategory={(slug) => router.push(`/#${slug}`)}
      />
      <main>
        <ArticleDetailPage
          slug={article.slug}
          initialArticle={article}
          initialRelated={related}
          onBack={() => router.push("/")}
          onOpenArticle={openArticle}
        />
      </main>
      <SiteFooter />
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        initialQuery={searchQuery}
        onOpenArticle={(slug) => {
          openArticle(slug);
          setSearchOpen(false);
        }}
      />
      <SitemapDialog
        open={sitemapOpen}
        onOpenChange={setSitemapOpen}
        onOpenArticle={(slug) => {
          openArticle(slug);
          setSitemapOpen(false);
        }}
      />
    </div>
  );
}
