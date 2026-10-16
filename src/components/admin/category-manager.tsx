"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, Pencil, Trash2, MoreVertical, Loader2, FolderTree } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import type { CategoryData } from "@/components/site/category-nav";

type ManagedCategory = CategoryData & { createdAt: string };

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

const palette = ["#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#84cc16", "#f97316", "#8b5cf6", "#ef4444"];

export function CategoryManager() {
  const [categories, setCategories] = useState<ManagedCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ManagedCategory | null>(null);
  const [toDelete, setToDelete] = useState<ManagedCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  // form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(palette[0]);

  const load = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const r = await fetch("/api/admin/categories");
    const data = await r.json();
    setCategories(data.categories || []);
    setLoading(false);
  };

  useEffect(() => { void load(false); }, []); // eslint-disable-line react-hooks/set-state-in-effect

  const resetForm = () => {
    setName(""); setSlug(""); setSlugTouched(false); setDescription(""); setColor(palette[0]);
    setCreating(false); setEditing(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error("Name is required"); return; }
    const payload = { name: name.trim(), slug: slug || slugify(name), description: description || undefined, color };
    try {
      if (editing) {
        const r = await fetch(`/api/admin/categories/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!r.ok) { const d = await r.json(); throw new Error(d.error || "Update failed"); }
        toast.success("Category updated");
      } else {
        const r = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!r.ok) { const d = await r.json(); throw new Error(d.error || "Create failed"); }
        toast.success("Category created");
      }
      resetForm();
      load();
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    }
  };

  const startEdit = (c: ManagedCategory) => {
    setEditing(c);
    setCreating(true);
    setName(c.name);
    setSlug(c.slug);
    setSlugTouched(true);
    setDescription(c.description || "");
    setColor(c.color || palette[0]);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const r = await fetch(`/api/admin/categories/${toDelete.id}`, { method: "DELETE" });
    setDeleting(false);
    if (r.ok) {
      toast.success("Category deleted");
      setToDelete(null);
      load();
    } else {
      const d = await r.json();
      toast.error(d.error || "Delete failed");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold mb-1">Categories</h1>
          <p className="text-sm text-muted-foreground">Organize your articles into browsable topics.</p>
        </div>
        {!creating && (
          <Button onClick={() => { setCreating(true); setEditing(null); resetForm(); setCreating(true); }} className="gap-2">
            <Plus className="size-4" /> New category
          </Button>
        )}
      </div>

      {creating && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FolderTree className="size-4 text-primary" />
              {editing ? "Edit category" : "New category"}
            </CardTitle>
            <CardDescription>{editing ? "Update the details below." : "Add a new topic for your articles."}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cname" className="mb-1.5">Name</Label>
                <Input
                  id="cname"
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setName(nextName);
                    if (!slugTouched) setSlug(slugify(nextName));
                  }}
                  placeholder="Technology & AI"
                  autoFocus
                  required
                />
              </div>
              <div>
                <Label htmlFor="cslug" className="mb-1.5">Slug</Label>
                <Input id="cslug" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} placeholder="technology" className="font-mono text-sm" />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="cdesc" className="mb-1.5">Description</Label>
                <Textarea id="cdesc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short description shown on the category page." rows={2} maxLength={500} />
              </div>
              <div className="md:col-span-2">
                <Label className="mb-1.5">Accent color</Label>
                <div className="flex flex-wrap gap-2">
                  {palette.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`size-9 rounded-full transition-transform ${color === c ? "ring-2 ring-offset-2 ring-foreground scale-110" : "hover:scale-105"}`}
                      style={{ backgroundColor: c }}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                </div>
              </div>
              <div className="md:col-span-2 flex gap-2 pt-2">
                <Button type="submit">{editing ? "Update category" : "Create category"}</Button>
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FolderTree className="size-8 mx-auto mb-2 opacity-30" />
              <p className="font-medium">No categories yet</p>
              <p className="text-sm">Create your first category to organize articles.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead className="text-center">Articles</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="size-3 rounded-full" style={{ backgroundColor: c.color || "var(--primary)" }} />
                        <span className="font-medium">{c.name}</span>
                      </div>
                      {c.description && <span className="text-xs text-muted-foreground line-clamp-1">{c.description}</span>}
                    </TableCell>
                    <TableCell><Badge variant="outline" className="font-mono text-xs font-normal">{c.slug}</Badge></TableCell>
                    <TableCell className="text-center tabular-nums">{c.articleCount}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{format(new Date(c.createdAt), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8"><MoreVertical className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => startEdit(c)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => setToDelete(c)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{toDelete?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete && toDelete.articleCount > 0
                ? `This category contains ${toDelete.articleCount} articles. Move or delete those articles first.`
                : "This action cannot be undone. The category will be permanently removed."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting || (!!toDelete && toDelete.articleCount > 0)}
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
