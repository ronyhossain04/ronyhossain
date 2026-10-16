"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { StaticPage } from "./static-page";
import { SearchDialog } from "./search-dialog";
import { SitemapDialog } from "./sitemap-dialog";
import { STATIC_PAGE_META, type StaticPageKey } from "@/lib/static-pages";

export function StaticPageRoute({ page }: { page: StaticPageKey }) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sitemapOpen, setSitemapOpen] = useState(false);

  const onSearch = (query: string) => {
    setSearchQuery(query);
    setSearchOpen(true);
  };

  const openArticle = (slug: string) => {
    router.push(`/#article/${encodeURIComponent(slug)}`);
  };

  useEffect(() => {
    const handleSitemapLink = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest("a");
      if (target?.getAttribute("href") === "#sitemap") {
        event.preventDefault();
        setSitemapOpen(true);
      }
    };
    document.addEventListener("click", handleSitemapLink);
    return () => document.removeEventListener("click", handleSitemapLink);
  }, []);

  return (
    <div className="site-shell">
      <SiteHeader
        onSearch={onSearch}
        onNavigateCategory={(slug) => router.push(`/#${slug}`)}
      />
      <main>
        <StaticPage
          page={page}
          onBack={() => router.push("/")}
          onNavigate={(nextPage) => router.push(STATIC_PAGE_META[nextPage].path)}
        />
      </main>
      <SiteFooter />
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        initialQuery={searchQuery}
        onOpenArticle={openArticle}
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
