"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, FileEdit, CheckCircle2, FolderTree, TrendingUp, Eye } from "lucide-react";
import type { CategoryData } from "@/components/site/category-nav";

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  status: string;
  featured: boolean;
  publishedAt: string | null;
  updatedAt: string;
  category: { name: string; slug: string; color: string | null } | null;
};

export function DashboardStats({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/articles").then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ]).then(([a, c]) => {
      setArticles(a.articles || []);
      setCategories(c.categories || []);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="h-16 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const total = articles.length;
  const drafts = articles.filter((a) => a.status === "DRAFT").length;
  const published = articles.filter((a) => a.status === "PUBLISHED").length;
  const featured = articles.filter((a) => a.featured).length;

  const stats = [
    { label: "Total articles", value: total, icon: FileText, color: "text-foreground", tab: "articles" },
    { label: "Published", value: published, icon: CheckCircle2, color: "text-emerald-600 dark:text-emerald-400", tab: "articles" },
    { label: "Drafts", value: drafts, icon: FileEdit, color: "text-amber-600 dark:text-amber-400", tab: "articles" },
    { label: "Featured", value: featured, icon: Eye, color: "text-primary", tab: "articles" },
    { label: "Categories", value: categories.length, icon: FolderTree, color: "text-rose-600 dark:text-rose-400", tab: "categories" },
  ];

  // Top categories by article count
  const topCats = [...categories].sort((a, b) => b.articleCount - a.articleCount).slice(0, 5);
  const maxCount = Math.max(1, ...topCats.map((c) => c.articleCount));

  // Recent articles
  const recent = [...articles].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl md:text-3xl font-bold mb-1">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Your publishing overview at a glance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onNavigate(s.tab)}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</span>
                <s.icon className={`size-4 ${s.color}`} />
              </div>
              <div className="font-serif text-3xl font-bold tabular-nums">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FolderTree className="size-4 text-primary" /> Articles by category
            </CardTitle>
            <CardDescription>Where your content lives.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCats.length === 0 && <p className="text-sm text-muted-foreground">No categories yet.</p>}
            {topCats.map((c) => (
              <div key={c.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-muted-foreground tabular-nums">{c.articleCount}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(c.articleCount / maxCount) * 100}%`,
                      backgroundColor: c.color || "var(--primary)",
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" /> Recently updated
            </CardTitle>
            <CardDescription>Last articles you touched.</CardDescription>
          </CardHeader>
          <CardContent>
            {recent.length === 0 && <p className="text-sm text-muted-foreground">No articles yet. Create your first one!</p>}
            <div className="space-y-3">
              {recent.map((a) => (
                <div key={a.id} className="flex items-center gap-3">
                  <span className={`size-2 rounded-full ${
                    a.status === "PUBLISHED" ? "bg-emerald-500" :
                    a.status === "DRAFT" ? "bg-amber-500" : "bg-muted-foreground"
                  }`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium line-clamp-1">{a.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.category?.name || "Uncategorized"} · {new Date(a.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{a.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
