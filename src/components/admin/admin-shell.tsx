"use client";

import { useEffect, useState } from "react";
import { AdminLogin, useAdminSession } from "./admin-login";
import { DashboardStats } from "./dashboard-stats";
import { ArticleManager, type AdminArticle } from "./article-manager";
import { ArticleEditor } from "./article-editor";
import { CategoryManager } from "./category-manager";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { LayoutDashboard, FileText, FolderTree, LogOut, Menu, ExternalLink, Settings, BookOpen } from "lucide-react";
import type { CategoryData } from "@/components/site/category-nav";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Tab = "dashboard" | "articles" | "categories" | "settings";
type EditorState = { mode: "list" } | { mode: "new" } | { mode: "edit"; article: AdminArticle };

export function AdminShell({ onExit }: { onExit: (hash?: string) => void }) {
  const { admin, checking, logout, refresh } = useAdminSession();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [editorState, setEditorState] = useState<EditorState>({ mode: "list" });
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Load categories for the editor + dashboard
  useEffect(() => {
    if (!admin) return;

    let cancelled = false;
    fetch("/api/admin/categories")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to load categories (${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setCategories(data.categories);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Failed to load admin categories:", error);
        toast.error("Could not load categories. Please refresh and try again.");
      });

    return () => {
      cancelled = true;
    };
  }, [admin, refreshKey]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin onLoggedIn={refresh} onBack={onExit} />;
  }

  const navItems = [
    { id: "dashboard" as Tab, label: "Dashboard", icon: LayoutDashboard },
    { id: "articles" as Tab, label: "Articles", icon: FileText },
    { id: "categories" as Tab, label: "Categories", icon: FolderTree },
  ];

  const handleNavigate = (t: string) => {
    setTab(t as Tab);
    setEditorState({ mode: "list" });
  };

  const handleExit = async () => {
    await logout();
    onExit();
  };

  // View a specific article on the public site (exits admin and opens the article)
  const viewOnSite = (slug: string) => {
    onExit(`article/${slug}`);
  };

  const Sidebar = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-5 border-b">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground font-serif font-bold text-lg">R</span>
        <div>
          <p className="font-serif font-bold text-sm leading-tight">Rony Hossain</p>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Admin Console</p>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((n) => (
          <button
            key={n.id}
            onClick={() => { handleNavigate(n.id); setMobileNavOpen(false); }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
              tab === n.id && (editorState.mode === "list") ? "bg-primary text-primary-foreground" : "hover:bg-accent text-foreground"
            )}
          >
            <n.icon className="size-4" />
            {n.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t space-y-2">
        <button
          onClick={() => onExit()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium hover:bg-accent transition-colors"
        >
          <ExternalLink className="size-4" /> View public site
        </button>
        <div className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
          <Avatar className="size-8">
            <AvatarFallback>{admin.name[0]}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium truncate">{admin.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{admin.email}</p>
          </div>
          <Button variant="ghost" size="icon" className="size-7" onClick={handleExit} aria-label="Sign out">
            <LogOut className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r bg-card sticky top-0 h-screen">
        {Sidebar}
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-64 p-0">
          {Sidebar}
        </SheetContent>
      </Sheet>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center gap-3 p-3 border-b bg-card sticky top-0 z-10">
          <Button variant="ghost" size="icon" onClick={() => setMobileNavOpen(true)} aria-label="Open nav">
            <Menu className="size-5" />
          </Button>
          <span className="font-serif font-bold">Admin</span>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
          {tab === "dashboard" && <DashboardStats onNavigate={handleNavigate} />}
          {tab === "articles" && editorState.mode === "list" && (
            <ArticleManager
              onEdit={(a) => setEditorState({ mode: "edit", article: a })}
              onNew={() => setEditorState({ mode: "new" })}
              refreshKey={refreshKey}
            />
          )}
          {tab === "articles" && editorState.mode !== "list" && (
            <ArticleEditor
              article={editorState.mode === "edit" ? editorState.article : null}
              categories={categories}
              onBack={() => {
                setEditorState({ mode: "list" });
                setRefreshKey(k => k + 1);
              }}
              onSaved={() => {
                setEditorState({ mode: "list" });
                setRefreshKey(k => k + 1);
              }}
              onViewOnSite={viewOnSite}
            />
          )}
          {tab === "categories" && <CategoryManager />}
          {tab === "settings" && (
            <div className="text-center py-20 text-muted-foreground">
              <Settings className="size-8 mx-auto mb-2 opacity-50" />
              <p className="font-medium">Site settings</p>
              <p className="text-sm">Coming soon — brand name, default SEO, social image.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
