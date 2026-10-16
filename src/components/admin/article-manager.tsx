"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Search, MoreVertical, Pencil, Trash2, Star, Eye, EyeOff, FileEdit, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export type AdminArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string; // only present when loaded from detail endpoint
  status: string;
  featured: boolean;
  coverImage: string | null;
  imageAlt: string | null;
  tags: string | null;
  focusKeyword: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  readMinutes: number;
  authorName: string;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  category: { id: string; name: string; slug: string; color: string | null } | null;
};

export function ArticleManager({
  onEdit,
  onNew,
  refreshKey,
}: {
  onEdit: (article: AdminArticle) => void;
  onNew: () => void;
  refreshKey: number;
}) {
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [toDelete, setToDelete] = useState<AdminArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (q) params.set("q", q);
    const r = await fetch(`/api/admin/articles?${params}`);
    const data = await r.json();
    setArticles(data.articles || []);
    setLoading(false);
  }, [status, q]);

  useEffect(() => { load(); }, [load, refreshKey]); // eslint-disable-line react-hooks/set-state-in-effect

  // Debounced search
  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [q]);

  const setStatus_ = async (article: AdminArticle, newStatus: string) => {
    const r = await fetch(`/api/admin/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (!r.ok) {
      const d = await r.json();
      toast.error(d.error || "Update failed");
      return;
    }
    toast.success(`Article ${newStatus.toLowerCase()}`);
    load();
  };

  const toggleFeatured = async (article: AdminArticle) => {
    const r = await fetch(`/api/admin/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !article.featured }),
    });
    if (r.ok) {
      toast.success(article.featured ? "Unfeatured" : "Featured");
      load();
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const r = await fetch(`/api/admin/articles/${toDelete.id}`, { method: "DELETE" });
    setDeleting(false);
    if (r.ok) {
      toast.success("Article deleted");
      setToDelete(null);
      load();
    } else {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold mb-1">Articles</h1>
          <p className="text-sm text-muted-foreground">Create, edit, publish, and organize your articles.</p>
        </div>
        <Button onClick={onNew} className="gap-2">
          <Plus className="size-4" /> New article
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title or slug..."
              className="pl-9"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              <SelectItem value="DRAFT">Drafts</SelectItem>
              <SelectItem value="PUBLISHED">Published</SelectItem>
              <SelectItem value="UNPUBLISHED">Unpublished</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table (desktop) / list (mobile) */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="font-medium mb-1">No articles found</p>
              <p className="text-sm">Try a different filter or create a new article.</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40%]">Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {articles.map((a) => (
                      <TableRow
                        key={a.id}
                        className="cursor-pointer hover:bg-accent/40"
                        onClick={() => onEdit(a)}
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {a.featured && <Star className="size-3.5 fill-amber-400 text-amber-400" />}
                            <span className="line-clamp-1">{a.title}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">/{a.slug}</span>
                        </TableCell>
                        <TableCell>
                          {a.category ? (
                            <Badge variant="outline" style={a.category.color ? { color: a.category.color, borderColor: `${a.category.color}40` } : undefined}>
                              {a.category.name}
                            </Badge>
                          ) : <span className="text-xs text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={a.status} />
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(a.updatedAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8">
                                <MoreVertical className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => onEdit(a)}>
                                <Pencil className="size-4" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleFeatured(a)}>
                                <Star className="size-4" /> {a.featured ? "Unfeature" : "Feature"}
                              </DropdownMenuItem>
                              {a.status !== "PUBLISHED" && (
                                <DropdownMenuItem onClick={() => setStatus_(a, "PUBLISHED")}>
                                  <CheckCircle2 className="size-4" /> Publish
                                </DropdownMenuItem>
                              )}
                              {a.status === "PUBLISHED" && (
                                <DropdownMenuItem onClick={() => setStatus_(a, "UNPUBLISHED")}>
                                  <EyeOff className="size-4" /> Unpublish
                                </DropdownMenuItem>
                              )}
                              {a.status !== "DRAFT" && (
                                <DropdownMenuItem onClick={() => setStatus_(a, "DRAFT")}>
                                  <FileEdit className="size-4" /> Move to draft
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => setToDelete(a)}>
                                <Trash2 className="size-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden divide-y">
                {articles.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 cursor-pointer hover:bg-accent/40"
                    onClick={() => onEdit(a)}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {a.featured && <Star className="size-3 fill-amber-400 text-amber-400 shrink-0" />}
                        <h3 className="font-medium line-clamp-1">{a.title}</h3>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{a.category?.name || "Uncategorized"}</span>
                      <span>{format(new Date(a.updatedAt), "MMM d, yyyy")}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this article?</AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;re about to permanently delete &ldquo;{toDelete?.title}&rdquo;. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "PUBLISHED") return <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"><Eye className="size-3 mr-1" />Published</Badge>;
  if (status === "DRAFT") return <Badge variant="outline" className="border-amber-200 text-amber-700 dark:border-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20"><FileEdit className="size-3 mr-1" />Draft</Badge>;
  return <Badge variant="outline" className="text-muted-foreground"><EyeOff className="size-3 mr-1" />Unpublished</Badge>;
}
