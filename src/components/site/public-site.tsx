"use client";

import { useEffect, useState, useCallback } from "react";
import { SiteHeader } from "./site-header";
import { Hero } from "./hero";
import { CategoryNav, type CategoryData } from "./category-nav";
import { ArticleGrid } from "./article-grid";
import { CategorySection } from "./category-section";
import { SiteFooter } from "./site-footer";
import { ArticleDetailPage } from "./article-detail-page";
import { SearchDialog } from "./search-dialog";
import { StaticPage } from "./static-page";
import type { StaticPageKey } from "@/lib/static-pages";
import { SitemapDialog } from "./sitemap-dialog";
import { Loader2, Sparkles, TrendingUp } from "lucide-react";
import type { ArticleCardData } from "./article-card";

export function PublicSite() {
  const [articles, setArticles] = useState<ArticleCardData[]>([]);
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Article routing: when articleSlug is set, show full article page instead of homepage
  const [articleSlug, setArticleSlug] = useState<string | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [staticPageKey, setStaticPageKey] = useState<StaticPageKey | null>(null);
  const [sitemapOpen, setSitemapOpen] = useState(false);

  // Load articles + categories (cache: no-store so new/updated articles appear immediately)
  const loadArticles = useCallback(async (cat: string | null) => {
    setLoading(true);
    const url = cat ? `/api/articles?category=${cat}&limit=50` : "/api/articles?limit=50";
    const data = await fetch(url, { cache: "no-store" }).then((r) => r.json()).catch(() => ({ articles: [] }));
    setArticles(data.articles || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch("/api/categories", { cache: "no-store" }).then((r) => r.json()).then((d) => setCategories(d.categories || []));
    loadArticles(null); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  useEffect(() => {
    loadArticles(activeCategory); // eslint-disable-line react-hooks/set-state-in-effect
  }, [activeCategory, loadArticles]);

  // Sync articleSlug + staticPageKey with URL hash
  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash;
      const m = h.match(/^#article\/(.+)$/);
      const staticMatch = h.match(/^#(about|contact|privacy|terms|cookies|affiliate)$/);
      // Category hashes from nav links: #technology, #education, etc.
      const knownCategories = ["#technology", "#education", "#business", "#lifestyle", "#home", "#travel"];
      const isCategoryHash = knownCategories.includes(h);
      const isHome = h === "" || h === "#" || h === "#home";

      if (m) {
        setArticleSlug(decodeURIComponent(m[1]));
        setStaticPageKey(null);
      } else if (staticMatch) {
        setStaticPageKey(staticMatch[1] as StaticPageKey);
        setArticleSlug(null);
      } else if (isHome || h.startsWith("#category-") || isCategoryHash) {
        // Returning to homepage — clear article/static view AND refetch articles
        const wasViewingArticle = articleSlug || staticPageKey;
        setArticleSlug(null);
        setStaticPageKey(null);
        if (wasViewingArticle) {
          loadArticles(activeCategory);
        }
        if (isCategoryHash) {
          setTimeout(() => {
            const catSlug = h.substring(1);
            const el = document.getElementById(catSlug);
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }, 100);
        }
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [articleSlug, staticPageKey, activeCategory, loadArticles]);

  // Navigate to an article (changes hash, which triggers the effect above)
  const openArticle = useCallback((slug: string) => {
    window.location.hash = `article/${slug}`;
    setArticleSlug(slug);
  }, []);

  // Navigate back to homepage
  const closeArticle = useCallback(() => {
    setArticleSlug(null);
    // Clear hash without jumping
    history.pushState(null, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Navigate to a static page (changes hash)
  const openStaticPage = useCallback((page: StaticPageKey) => {
    window.location.hash = page;
    setStaticPageKey(page);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // Navigate to a category on the homepage (from header nav links)
  // This prevents the browser's default hash-scroll behavior and handles
  // the navigation properly whether we're on an article page or homepage
  const navigateToCategory = useCallback((slug: string) => {
    // If we're viewing an article or static page, go back to homepage first
    if (articleSlug || staticPageKey) {
      setArticleSlug(null);
      setStaticPageKey(null);
      // Set hash to category — will trigger scroll after homepage renders
      // Use history.pushState to avoid browser default scroll
      history.pushState(null, "", `#${slug}`);
      // Wait for homepage to render, then scroll to category section
      setTimeout(() => {
        const el = document.getElementById(slug);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 200);
    } else {
      // Already on homepage — just scroll to the category section
      const el = document.getElementById(slug);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        // Category section not found (maybe filtered out) — set hash anyway
        window.location.hash = slug;
      }
    }
  }, [articleSlug, staticPageKey]);

  // Navigate back to homepage
  const closeStaticPage = useCallback(() => {
    setStaticPageKey(null);
    history.pushState(null, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Handle hash links to open sitemap
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a") as HTMLAnchorElement | null;
      if (!target) return;
      const href = target.getAttribute("href") || "";
      if (href === "#sitemap") { e.preventDefault(); setSitemapOpen(true); }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const onSearch = (q: string) => {
    setSearchQuery(q);
    setSearchOpen(true);
  };

  const featuredArticle = articles.find((a) => a.featured) || articles[0];
  const nonFeatured = articles.filter((a) => a.id !== featuredArticle?.id);
  const latest = nonFeatured.slice(0, 9);
  const trending = [...nonFeatured].sort((a, b) => (b.readMinutes || 0) - (a.readMinutes || 0)).slice(0, 4);

  // === Article detail page (full page, not modal) ===
  if (articleSlug) {
    return (
      <div className="site-shell">
        <SiteHeader onSearch={onSearch} onNavigateCategory={navigateToCategory} />
        <main>
          <ArticleDetailPage
            slug={articleSlug}
            onBack={closeArticle}
            onOpenArticle={openArticle}
          />
        </main>
        <SiteFooter />
        {/* Search still accessible from header while viewing article */}
        <SearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          initialQuery={searchQuery}
          onOpenArticle={(s) => {
            openArticle(s);
            setSearchOpen(false);
          }}
        />
      </div>
    );
  }

  // === Static page (full page, not modal) ===
  if (staticPageKey) {
    return (
      <div className="site-shell">
        <SiteHeader onSearch={onSearch} onNavigateCategory={navigateToCategory} />
        <main>
          <StaticPage
            page={staticPageKey}
            onBack={closeStaticPage}
            onNavigate={openStaticPage}
          />
        </main>
        <SiteFooter />
        <SearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          initialQuery={searchQuery}
          onOpenArticle={(s) => {
            openArticle(s);
            setSearchOpen(false);
          }}
        />
      </div>
    );
  }

  // === Homepage ===
  return (
    <div className="site-shell">
      <SiteHeader onSearch={onSearch} />

      <main>
        {/* Hero / Featured */}
        {loading && (
          <div className="container mx-auto py-20 flex items-center justify-center">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        )}
        {!loading && featuredArticle && (
          <Hero article={featuredArticle} onOpen={openArticle} />
        )}

        {/* Trending bar */}
        {!loading && trending.length > 0 && (
          <section className="border-b border-border/60 bg-secondary/30">
            <div className="container mx-auto px-4 md:px-6 py-6">
              <div className="flex items-center gap-2 mb-3 text-sm font-medium">
                <TrendingUp className="size-4 text-primary" />
                Trending now
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {trending.map((a, i) => (
                  <button
                    key={a.id}
                    onClick={() => openArticle(a.slug)}
                    className="text-left group"
                  >
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-serif text-3xl font-bold text-primary/30">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-xs uppercase tracking-wide text-muted-foreground">
                        {a.category?.name}
                      </span>
                    </div>
                    <h3 className="font-serif font-semibold text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                      {a.title}
                    </h3>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Category filter + Latest grid */}
        <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="size-4 text-primary" />
                  <h2 className="font-serif text-2xl md:text-3xl font-bold tracking-tight">Latest articles</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  Fresh writing on technology, money, habits, and more. Filter by category or search for something specific.
                </p>
              </div>
              <CategoryNav
                categories={categories}
                active={activeCategory}
                onSelect={setActiveCategory}
              />
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-border/60 overflow-hidden">
                    <div className="aspect-[16/10] bg-muted animate-pulse" />
                    <div className="p-5 space-y-3">
                      <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-muted rounded animate-pulse w-full" />
                      <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ArticleGrid
                articles={latest}
                onOpen={openArticle}
                emptyMessage={activeCategory ? "No articles in this category yet." : "No articles yet."}
              />
            )}
          </div>
        </section>

        {/* By category */}
        {!activeCategory && !loading && categories.length > 0 && (
          <section className="container mx-auto px-4 md:px-6 pb-16 space-y-16">
            {categories.map((c) => {
              const catArticles = articles.filter((a) => a.category?.slug === c.slug);
              if (catArticles.length === 0) return null;
              return (
                <CategorySection
                  key={c.id}
                  id={c.slug}
                  name={c.name}
                  description={c.description}
                  color={c.color}
                  articles={catArticles}
                  onOpen={openArticle}
                  onSeeAll={() => {
                    setActiveCategory(c.slug);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              );
            })}
          </section>
        )}
      </main>

      <SiteFooter />

      {/* Search */}
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        initialQuery={searchQuery}
        onOpenArticle={(s) => {
          openArticle(s);
          setSearchOpen(false);
        }}
      />
      {/* Sitemap */}
      <SitemapDialog
        open={sitemapOpen}
        onOpenChange={setSitemapOpen}
        onOpenArticle={(s) => {
          openArticle(s);
          setSitemapOpen(false);
        }}
      />
    </div>
  );
}
