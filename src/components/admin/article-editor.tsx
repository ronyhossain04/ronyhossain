"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowLeft, Save, Eye, Send, Loader2, Sparkles, Image as ImageIcon, Link2,
  Search as SeoIcon, ExternalLink, Heading2, Heading3, Bold, Italic,
  List, ListOrdered, Link as LinkIcon, Quote, Check, AlertCircle, RefreshCw, Search, X,
  Heading1, Heading4, Strikethrough, Code, Table as TableIcon, Minus, Maximize2, Minimize2,
  Pilcrow, Type,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import { toast } from "sonner";
import type { AdminArticle } from "./article-manager";
import type { CategoryData } from "@/components/site/category-nav";
import { ArticlePreviewFull, type PreviewData } from "./article-preview-full";

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

export function ArticleEditor({
  article,
  categories,
  onBack,
  onSaved,
  onViewOnSite,
}: {
  article: AdminArticle | null; // null = new
  categories: CategoryData[];
  onBack: () => void;
  onSaved: () => void;
  onViewOnSite: (slug: string) => void;
}) {
  const [articleId, setArticleId] = useState(article?.id || null);
  const isNew = !articleId;
  const [title, setTitle] = useState(article?.title || "");
  const [slug, setSlug] = useState(article?.slug || "");
  const [slugTouched, setSlugTouched] = useState(!!article);
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [excerpt, setExcerpt] = useState(article?.excerpt || "");
  const [content, setContent] = useState(article?.content || "## Start writing\n\nUse markdown. Headings (##, ###), lists, **bold**, *italic*, and [links](https://example.com) all work.");
  const [categoryId, setCategoryId] = useState(article?.category?.id || categories[0]?.id || "");
  const [coverImage, setCoverImage] = useState(article?.coverImage || "");
  const [imageAlt, setImageAlt] = useState(article?.imageAlt || "");
  const [tags, setTags] = useState(article?.tags || "");
  const [focusKeyword, setFocusKeyword] = useState(article?.focusKeyword || "");
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription || "");
  const [featured, setFeatured] = useState(article?.featured || false);
  const [status, setStatus] = useState<string>(article?.status || "DRAFT");
  const [saving, setSaving] = useState(false);
  const [autoSavedAt, setAutoSavedAt] = useState<Date | null>(null);
  const [dirty, setDirty] = useState(false);
  const [savedSlug, setSavedSlug] = useState<string | null>(article?.slug || null); // slug of last saved version
  const [splitView, setSplitView] = useState(true); // split editor+preview on desktop
  const [loadingFull, setLoadingFull] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInlineImage, setUploadingInlineImage] = useState(false);
  const [previewFull, setPreviewFull] = useState(false);
  const [fullscreen, setFullscreen] = useState(false); // editor fullscreen mode
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);
  const lastSavedRef = useRef<string>("");
  const savingRef = useRef(false);

  // If editing an existing article and content isn't in the passed object,
  // load the full article from the detail endpoint
  useEffect(() => {
    if (!article || article.content) return;
    setLoadingFull(true); // eslint-disable-line react-hooks/set-state-in-effect
    fetch(`/api/admin/articles/${article.id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const a = data.article;
        if (!a) return;
        setContent(a.content || "");
        setExcerpt(a.excerpt || "");
        setTags(a.tags || "");
        setFocusKeyword(a.focusKeyword || "");
        setSeoTitle(a.seoTitle || "");
        setSeoDescription(a.seoDescription || "");
        setCoverImage(a.coverImage || "");
        setImageAlt(a.imageAlt || "");
        setCategoryId(a.category?.id || categoryId);
        setFeatured(a.featured || false);
        setStatus(a.status || "DRAFT");
      })
      .catch(() => toast.error("Failed to load article"))
      .finally(() => setLoadingFull(false));

  }, [article?.id]);

  // Track dirty state (changes since last save)
  useEffect(() => {
    const sig = JSON.stringify({ title, slug, excerpt, content, categoryId, coverImage, imageAlt, tags, focusKeyword, seoTitle, seoDescription, featured });
    if (lastSavedRef.current === "") {
      lastSavedRef.current = sig;
    } else if (sig !== lastSavedRef.current) {
      setDirty(true);
    }
  }, [title, slug, excerpt, content, categoryId, coverImage, imageAlt, tags, seoTitle, seoDescription, featured]);

  // Slug availability check (debounced)
  useEffect(() => {
    if (!slug || slug === savedSlug) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ slug });
        const r = await fetch(`/api/admin/articles?${params}`, { cache: "no-store" });
        if (!r.ok) throw new Error("Unable to check slug availability");
        const data = await r.json();
        const taken = (data.articles || []).some(
          (candidate: { slug: string; id: string }) =>
            candidate.slug === slug && candidate.id !== articleId
        );
        if (!cancelled) setSlugStatus(taken ? "taken" : "available");
      } catch {
        if (!cancelled) setSlugStatus("idle");
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [slug, savedSlug, articleId]);

  // Auto-calculate read time from word count + detailed stats
  const stats = useMemo(() => {
    const trimmed = content.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const chars = content.length;
    const charsNoSpaces = content.replace(/\s/g, "").length;
    const paragraphs = trimmed ? trimmed.split(/\n\n+/).filter(p => p.trim().length > 0).length : 0;
    const sentences = trimmed ? (trimmed.match(/[.!?]+(?:\s|$)/g) || []).length : 0;
    const headings = (content.match(/^#{1,6}\s+.+$/gm) || []).length;
    return { words, chars, charsNoSpaces, paragraphs, sentences, headings };
  }, [content]);
  const wordCount = stats.words;
  const autoReadMinutes = Math.max(1, Math.ceil(wordCount / 220));

  const seoTitleLen = seoTitle.length || title.length;
  const seoDescLen = seoDescription.length || excerpt.length;

  // Build preview data for full-screen preview (memoized to prevent re-render loops)
  const previewData = useMemo<PreviewData>(() => ({
    title,
    slug,
    excerpt,
    content,
    coverImage,
    imageAlt,
    tags,
    focusKeyword,
    seoTitle,
    seoDescription,
    authorName: article?.authorName || "Rony Hossain",
    readMinutes: autoReadMinutes,
    featured,
    status,
    category: categories.find(c => c.id === categoryId) || null,
  }), [title, slug, excerpt, content, coverImage, imageAlt, tags, focusKeyword, seoTitle, seoDescription, autoReadMinutes, featured, status, categoryId, categories, article]);

  const uploadCoverImage = async (file: File) => {
    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Image upload failed");
      }
      setCoverImage(result.url);
      toast.success("Image uploaded to Supabase Storage");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  const uploadInlineImage = async (file: File) => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? content.length;
    const end = textarea?.selectionEnd ?? content.length;
    const altText = content.substring(start, end).trim() || file.name.replace(/\.[^.]+$/, "");

    setUploadingInlineImage(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Image upload failed");
      }

      const before = content.slice(0, start);
      const after = content.slice(end);
      const markdown = `![${altText.replace(/\]/g, "\\]")}](${result.url})`;
      const insertion = `${before && !before.endsWith("\n") ? "\n\n" : ""}${markdown}${after && !after.startsWith("\n") ? "\n\n" : ""}`;
      setContent(`${before}${insertion}${after}`);
      toast.success("Image uploaded and added to article content");

      requestAnimationFrame(() => {
        const editor = textareaRef.current;
        if (!editor) return;
        editor.focus();
        const cursor = before.length + insertion.length;
        editor.setSelectionRange(cursor, cursor);
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploadingInlineImage(false);
    }
  };

  async function doSave(newStatus: string, isAutoSave = false) {
    if (savingRef.current) return;
    if (!title.trim()) {
      if (!isAutoSave) toast.error("Title is required");
      return;
    }
    if (!excerpt.trim()) {
      if (!isAutoSave) toast.error("Excerpt is required");
      return;
    }
    if (!content.trim()) {
      if (!isAutoSave) toast.error("Content is required");
      return;
    }
    if (!categoryId) {
      if (!isAutoSave) toast.error("Please select a category");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    const payload = {
      title: title.trim(),
      slug: slug || slugify(title),
      excerpt: excerpt.trim(),
      content: content.trim(),
      categoryId,
      coverImage: coverImage || "",
      imageAlt: imageAlt || undefined,
      tags: tags || undefined,
      focusKeyword: focusKeyword || undefined,
      seoTitle: seoTitle || undefined,
      seoDescription: seoDescription || undefined,
      readMinutes: autoReadMinutes,
      featured,
      status: newStatus,
    };

    try {
      const url = articleId ? `/api/admin/articles/${articleId}` : "/api/admin/articles";
      const method = articleId ? "PATCH" : "POST";
      const r = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Save failed");

      const savedSlug = data.article.slug;
      setArticleId(data.article.id);
      setSavedSlug(savedSlug);
      setSlug(savedSlug);
      setSlugTouched(true);
      setSlugStatus("idle");
      lastSavedRef.current = JSON.stringify({ title, slug: savedSlug, excerpt, content, categoryId, coverImage, imageAlt, tags, focusKeyword, seoTitle, seoDescription, featured });
      setDirty(false);
      setAutoSavedAt(new Date());

      if (newStatus === "PUBLISHED") {
        setStatus("PUBLISHED");
        toast.success(`Article ${isNew ? "published" : "updated"}! Landing page updated.`, {
          action: {
            label: "View on site",
            onClick: () => onViewOnSite(savedSlug),
          },
        });
        onSaved();
      } else if (isAutoSave) {
        toast.success("Draft auto-saved", { duration: 2000 });
      } else {
        toast.success("Draft saved");
        onSaved();
      }
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  // Auto-save draft every 30s if dirty and not saving.
  useEffect(() => {
    if (!dirty || saving || (!isNew && status !== "DRAFT")) return;

    const timer = setTimeout(() => {
      void doSave("DRAFT", true);
    }, 30000);
    return () => clearTimeout(timer);
  }, [dirty, saving, status, isNew, title, slug, excerpt, content, categoryId, coverImage, imageAlt, tags, seoTitle, seoDescription, featured]);

  const save = (newStatus?: string) => doSave(newStatus || status, false);

  // Keyboard shortcuts + Tab support + auto-pair
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = content.substring(start, end);

    // Tab key — insert 2 spaces instead of changing focus
    if (e.key === "Tab") {
      e.preventDefault();
      const spaces = "  ";
      if (e.shiftKey) {
        // Shift+Tab — remove 2 spaces from line start if present
        const lineStart = content.lastIndexOf("\n", start - 1) + 1;
        if (content.substring(lineStart, lineStart + 2) === "  ") {
          const newContent = content.substring(0, lineStart) + content.substring(lineStart + 2);
          setContent(newContent);
          setTimeout(() => ta.setSelectionRange(start - 2, end - 2), 0);
        }
      } else {
        const newContent = content.substring(0, start) + spaces + content.substring(end);
        setContent(newContent);
        setTimeout(() => ta.setSelectionRange(start + 2, start + 2), 0);
      }
      return;
    }

    // Auto-pair brackets, quotes, backticks
    const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" };
    if (pairs[e.key] && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const closing = pairs[e.key];
      const newContent = content.substring(0, start) + e.key + closing + content.substring(end);
      setContent(newContent);
      // If text was selected, wrap it; place cursor after opening char
      if (selected) {
        setTimeout(() => ta.setSelectionRange(start + 1, end + 1), 0);
      } else {
        setTimeout(() => ta.setSelectionRange(start + 1, start + 1), 0);
      }
      return;
    }

    // Auto-skip closing char if typing it with cursor before it
    if ([")", "]", "}", '"', "'", "`"].includes(e.key) && !e.ctrlKey && !e.metaKey) {
      if (content[start] === e.key) {
        e.preventDefault();
        setTimeout(() => ta.setSelectionRange(start + 1, start + 1), 0);
        return;
      }
    }

    // Enter key — auto-continue lists
    if (e.key === "Enter" && !e.shiftKey) {
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;
      const currentLine = content.substring(lineStart, start);
      // Match: "- " or "* " or "1. " or "  - "
      const listMatch = currentLine.match(/^(\s*)([-*]|\d+\.)\s+/);
      if (listMatch) {
        e.preventDefault();
        const indent = listMatch[1];
        const marker = listMatch[2];
        // If line is empty (just the list marker), remove it and exit list
        if (currentLine.trim() === marker) {
          const newContent = content.substring(0, lineStart) + content.substring(start);
          setContent(newContent);
          return;
        }
        // Continue list — increment number if ordered
        let nextMarker = marker;
        if (/^\d+$/.test(marker)) {
          nextMarker = String(parseInt(marker) + 1);
        }
        const insert = "\n" + indent + nextMarker + " ";
        const newContent = content.substring(0, start) + insert + content.substring(end);
        setContent(newContent);
        setTimeout(() => ta.setSelectionRange(start + insert.length, start + insert.length), 0);
        return;
      }
    }

    // Keyboard shortcuts (Ctrl/Cmd + key)
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === "b") { e.preventDefault(); insertMarkdown("bold"); return; }
      if (key === "i") { e.preventDefault(); insertMarkdown("italic"); return; }
      if (key === "k") { e.preventDefault(); insertMarkdown("link"); return; }
      if (key === "s") { e.preventDefault(); save("DRAFT"); return; }
      if (key === "1") { e.preventDefault(); insertMarkdown("h1"); return; }
      if (key === "2") { e.preventDefault(); insertMarkdown("h2"); return; }
      if (key === "3") { e.preventDefault(); insertMarkdown("h3"); return; }
      if (key === "enter") {
        e.preventDefault();
        setFullscreen(!fullscreen);
        return;
      }
    }
  };

  // Markdown toolbar actions
  const insertMarkdown = (type: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = content.substring(start, end);
    let insertion = "";
    let cursorOffset = 0;

    switch (type) {
      case "h2":
        insertion = `## ${selected || "Heading"}`;
        cursorOffset = selected ? insertion.length : 3;
        break;
      case "h3":
        insertion = `### ${selected || "Heading"}`;
        cursorOffset = selected ? insertion.length : 4;
        break;
      case "bold":
        insertion = `**${selected || "bold text"}**`;
        cursorOffset = selected ? insertion.length : 11;
        break;
      case "italic":
        insertion = `*${selected || "italic text"}*`;
        cursorOffset = selected ? insertion.length : 12;
        break;
      case "ul":
        insertion = selected
          ? selected.split("\n").map(l => `- ${l}`).join("\n")
          : "- List item";
        cursorOffset = insertion.length;
        break;
      case "ol":
        insertion = selected
          ? selected.split("\n").map((l, i) => `${i + 1}. ${l}`).join("\n")
          : "1. List item";
        cursorOffset = insertion.length;
        break;
      case "link":
        insertion = `[${selected || "link text"}](https://example.com)`;
        cursorOffset = insertion.length;
        break;
      case "quote":
        insertion = `> ${selected || "Quote"}`;
        cursorOffset = insertion.length;
        break;
      case "h1":
        insertion = `# ${selected || "Heading 1"}`;
        cursorOffset = selected ? insertion.length : 9;
        break;
      case "h4":
        insertion = `#### ${selected || "Heading 4"}`;
        cursorOffset = selected ? insertion.length : 10;
        break;
      case "strikethrough":
        insertion = `~~${selected || "strikethrough"}~~`;
        cursorOffset = selected ? insertion.length : 15;
        break;
      case "code":
        insertion = selected.includes("\n")
          ? "```\n" + selected + "\n```"
          : "`" + (selected || "code") + "`";
        cursorOffset = insertion.length;
        break;
      case "codeblock":
        insertion = "```\n" + (selected || "code here") + "\n```";
        cursorOffset = insertion.length;
        break;
      case "table":
        insertion = "| Column 1 | Column 2 | Column 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |";
        cursorOffset = insertion.length;
        break;
      case "hr":
        insertion = `\n---\n`;
        cursorOffset = insertion.length;
        break;
    }

    const newContent = content.substring(0, start) + insertion + content.substring(end);
    setContent(newContent);
    // Refocus and place cursor
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + cursorOffset, start + cursorOffset);
    }, 0);
  };

  const toolbarButtons = [
    { icon: Heading1, type: "h1", title: "Heading 1 (Ctrl+1)" },
    { icon: Heading2, type: "h2", title: "Heading 2 (Ctrl+2)" },
    { icon: Heading3, type: "h3", title: "Heading 3 (Ctrl+3)" },
    { icon: Heading4, type: "h4", title: "Heading 4" },
    { icon: Bold, type: "bold", title: "Bold (Ctrl+B)" },
    { icon: Italic, type: "italic", title: "Italic (Ctrl+I)" },
    { icon: Strikethrough, type: "strikethrough", title: "Strikethrough" },
    { icon: List, type: "ul", title: "Bullet list" },
    { icon: ListOrdered, type: "ol", title: "Numbered list" },
    { icon: Quote, type: "quote", title: "Blockquote" },
    { icon: Code, type: "code", title: "Inline code" },
    { icon: Code, type: "codeblock", title: "Code block" },
    { icon: TableIcon, type: "table", title: "Table" },
    { icon: ImageIcon, type: "image", title: "Image" },
    { icon: LinkIcon, type: "link", title: "Link (Ctrl+K)" },
    { icon: Minus, type: "hr", title: "Horizontal rule" },
  ];

  if (loadingFull) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading article…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10 bg-background/80 backdrop-blur-md py-3 -mx-4 px-4 border-b">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={onBack} className="size-9">
            <ArrowLeft className="size-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">{isNew ? "New article" : "Edit article"}</p>
              <Badge variant="outline" className="text-[10px] py-0 px-1.5">{status}</Badge>
              {dirty && <span className="text-[10px] text-amber-600">● unsaved</span>}
              {autoSavedAt && !dirty && <span className="text-[10px] text-muted-foreground">saved {formatTimeAgo(autoSavedAt)}</span>}
            </div>
            <h1 className="font-serif text-lg font-bold line-clamp-1">{title || "Untitled"}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Full-screen preview */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPreviewFull(true)}
            disabled={saving}
            className="gap-2"
            title="Preview how this article will look on the public site"
          >
            <Eye className="size-4" /> <span className="hidden sm:inline">Preview</span>
          </Button>
          {/* View on site — only if article is published and saved */}
          {(status === "PUBLISHED" || article?.status === "PUBLISHED") && savedSlug && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewOnSite(savedSlug)}
              className="gap-2 hidden md:inline-flex"
              title="Open this article on the public site"
            >
              <ExternalLink className="size-4" /> View on site
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => save("DRAFT")} disabled={saving} className="gap-2 hidden sm:inline-flex">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save draft
          </Button>
          <Button size="sm" onClick={() => save("PUBLISHED")} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {status === "PUBLISHED" ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        {/* Main column */}
        <div className="space-y-5 min-w-0">
          {/* Title + slug + excerpt */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <div>
                <Label htmlFor="title" className="mb-1.5">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setTitle(nextTitle);
                    if (!slugTouched) {
                      const nextSlug = slugify(nextTitle);
                      setSlug(nextSlug);
                      setSlugStatus(nextSlug && nextSlug !== savedSlug ? "checking" : "idle");
                    }
                  }}
                  placeholder="How to Build Better Daily Habits That Actually Stick"
                  className="text-lg font-serif h-12"
                />
              </div>
              <div>
                <Label htmlFor="slug" className="mb-1.5 flex items-center gap-2">
                  URL slug
                  <span className="text-xs text-muted-foreground font-normal">/articles/{slug || "..."}</span>
                  <span className="ml-auto flex items-center gap-1 text-xs">
                    {slugStatus === "checking" && <><Loader2 className="size-3 animate-spin" /> checking…</>}
                    {slugStatus === "available" && <span className="text-emerald-600 flex items-center gap-1"><Check className="size-3" /> available</span>}
                    {slugStatus === "taken" && <span className="text-destructive flex items-center gap-1"><AlertCircle className="size-3" /> already used</span>}
                  </span>
                </Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => {
                    const nextSlug = slugify(e.target.value);
                    setSlug(nextSlug);
                    setSlugTouched(true);
                    setSlugStatus(nextSlug && nextSlug !== savedSlug ? "checking" : "idle");
                  }}
                  placeholder="how-to-build-better-habits"
                  className="font-mono text-sm"
                />
              </div>
              <div>
                <Label htmlFor="excerpt" className="mb-1.5">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="A one or two sentence summary that appears on cards and in search results."
                  rows={2}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground mt-1 text-right">{excerpt.length}/500</p>
              </div>
            </CardContent>
          </Card>

          {/* Content editor with toolbar + split view */}
          <Card className={fullscreen ? "fixed inset-0 z-50 rounded-none m-0 overflow-auto" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" /> Article content
                </CardTitle>
                <div className="flex items-center gap-3">
                  {/* Detailed stats */}
                  <div className="hidden md:flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
                    <span title="Word count" className="flex items-center gap-1"><Type className="size-3" /> {stats.words}</span>
                    <span title="Characters" className="flex items-center gap-1">{stats.chars} chars</span>
                    <span title="Paragraphs" className="flex items-center gap-1"><Pilcrow className="size-3" /> {stats.paragraphs}</span>
                    <span title="Headings" className="flex items-center gap-1">{stats.headings} H</span>
                    <span title="Read time">~{autoReadMinutes} min</span>
                  </div>
                  {/* Mobile compact stats */}
                  <span className="text-xs text-muted-foreground tabular-nums md:hidden">
                    {wordCount}w · ~{autoReadMinutes}m
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSplitView(!splitView)}
                    className="h-7 text-xs gap-1.5 hidden lg:inline-flex"
                    title={splitView ? "Single view" : "Split view"}
                  >
                    <RefreshCw className="size-3" /> {splitView ? "Single" : "Split"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFullscreen(!fullscreen)}
                    className="h-7 text-xs gap-1.5"
                    title={fullscreen ? "Exit fullscreen (Ctrl+Enter)" : "Fullscreen editor (Ctrl+Enter)"}
                  >
                    {fullscreen ? <Minimize2 className="size-3" /> : <Maximize2 className="size-3" />}
                    <span className="hidden sm:inline">{fullscreen ? "Exit" : "Focus"}</span>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Markdown toolbar */}
              <div className="flex flex-wrap items-center gap-1 mb-3 p-1.5 rounded-lg border bg-muted/40 sticky top-0 z-10 bg-muted/95 backdrop-blur-sm">
                <input
                  ref={inlineImageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void uploadInlineImage(file);
                  }}
                />
                {toolbarButtons.map((b) => (
                  <Button
                    key={b.type}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      if (b.type === "image") {
                        inlineImageInputRef.current?.click();
                      } else {
                        insertMarkdown(b.type);
                      }
                    }}
                    title={b.type === "image" ? "Upload and insert image" : b.title}
                    type="button"
                    disabled={b.type === "image" && uploadingInlineImage}
                  >
                    {b.type === "image" && uploadingInlineImage
                      ? <Loader2 className="size-4 animate-spin" />
                      : <b.icon className="size-4" />}
                  </Button>
                ))}
                <div className="ml-auto text-[11px] text-muted-foreground pr-2 hidden sm:block">
                  Shortcuts: Ctrl+B bold · Ctrl+I italic · Ctrl+K link · Ctrl+S save
                </div>
              </div>

              {/* Split view: editor + preview side by side (desktop) */}
              {splitView ? (
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">Write</p>
                    <Textarea
                      ref={textareaRef}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={uploadingInlineImage}
                      rows={fullscreen ? 30 : 22}
                      className="font-mono text-sm leading-relaxed resize-y focus-visible:ring-2 focus-visible:ring-primary"
                      placeholder="## Start writing...

Type # for H1, ## for H2
- Bullet lists auto-continue on Enter
**bold** *italic* ~~strikethrough~~
[link](url) ![image](url)
Tab key inserts spaces
Ctrl+B/I/K for shortcuts"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">Preview</p>
                    <ScrollArea className={fullscreen ? "h-[calc(100vh-200px)] rounded-lg border p-4 bg-background" : "h-[500px] rounded-lg border p-4 bg-background"}>
                      <article className="article-prose">
                        <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{content}</ReactMarkdown>
                      </article>
                    </ScrollArea>
                  </div>
                </div>
              ) : (
                <div>
                  <Textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={uploadingInlineImage}
                    rows={fullscreen ? 35 : 22}
                    className="font-mono text-sm leading-relaxed resize-y focus-visible:ring-2 focus-visible:ring-primary"
                    placeholder="## Start writing...

Type # for H1, ## for H2
- Bullet lists auto-continue on Enter
**bold** *italic* ~~strikethrough~~
[link](url) ![image](url)
Tab key inserts spaces
Ctrl+B/I/K for shortcuts"
                  />
                  <p className="text-xs text-muted-foreground mt-2">Markdown: ## H2, ### H3, **bold**, *italic*, ~~strike~~, `code`, [link](url), - list, |table|, ![img](url)</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          {/* Publish box */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Publish</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="featured" className="text-sm">Featured</Label>
                <Switch id="featured" checked={featured} onCheckedChange={setFeatured} />
              </div>
              {featured && <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300"><Sparkles className="size-3 mr-1" />Highlighted on homepage</Badge>}
              <div>
                <Label className="mb-1.5 text-sm">Read time (auto-calculated)</Label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-md border bg-muted/30 text-sm">
                  <span className="font-medium tabular-nums">{autoReadMinutes} min</span>
                  <span className="text-xs text-muted-foreground">· from {wordCount} words</span>
                </div>
              </div>
              <div>
                <Label className="mb-1.5 text-sm">Current status</Label>
                <div className="flex items-center gap-2">
                  <Badge variant={status === "PUBLISHED" ? "default" : "outline"}>{status}</Badge>
                  {article?.publishedAt && (
                    <span className="text-xs text-muted-foreground">
                      Published {new Date(article.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
                {status === "PUBLISHED" && (
                  <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
                    <Check className="size-3" /> Visible on the public site
                  </p>
                )}
                {status === "DRAFT" && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                    <AlertCircle className="size-3" /> Not visible publicly until published
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Category */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Category &amp; tags</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="mb-1.5 text-sm">Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="tags" className="mb-1.5 text-sm">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="habits, productivity, psychology"
                />
                {tags && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {tags.split(",").map((t) => t.trim()).filter(Boolean).map((t, i) => (
                      <Badge key={i} variant="outline" className="text-xs font-normal">#{t}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Cover image */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ImageIcon className="size-4" /> Cover image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="cover-upload" className="mb-1.5 text-sm">Upload image to Supabase Storage</Label>
                <Input
                  id="cover-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={uploadingCover}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = "";
                    if (file) void uploadCoverImage(file);
                  }}
                />
                {uploadingCover && (
                  <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="size-3 animate-spin" /> Uploading image...
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="cover" className="mb-1.5 text-sm">Image URL (or upload above)</Label>
                <Input
                  id="cover"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
              {coverImage && (
                <div className="aspect-[16/10] rounded-lg overflow-hidden bg-muted border">
                  <img src={coverImage} alt={imageAlt || "Cover preview"} className="w-full h-full object-cover" />
                </div>
              )}
              <div>
                <Label htmlFor="alt" className="mb-1.5 text-sm">Alt text</Label>
                <Input
                  id="alt"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="A descriptive alt text for accessibility and SEO"
                />
              </div>
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <SeoIcon className="size-4" /> SEO settings
              </CardTitle>
              <CardDescription className="text-xs">Controls what appears in search results and social shares.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Focus Keyword */}
              <div>
                <Label htmlFor="focusKeyword" className="mb-1.5 text-sm flex items-center gap-2">
                  <Search className="size-3.5 text-primary" /> Focus keyword
                </Label>
                <Input
                  id="focusKeyword"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  placeholder="e.g. build better habits"
                  className="font-medium"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  The primary keyword you want this article to rank for.
                </p>
              </div>

              {/* SEO analysis */}
              <SeoAnalysis
                keyword={focusKeyword}
                title={title}
                slug={slug}
                excerpt={excerpt}
                content={content}
                seoTitle={seoTitle}
                seoDescription={seoDescription}
                wordCount={wordCount}
              />

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label htmlFor="seoTitle" className="text-sm">SEO title</Label>
                  <span className={`text-xs tabular-nums ${seoTitleLen > 60 ? "text-amber-600" : "text-muted-foreground"}`}>{seoTitleLen}/60</span>
                </div>
                <Input
                  id="seoTitle"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || "Falls back to article title"}
                  maxLength={100}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label htmlFor="seoDesc" className="text-sm">SEO description</Label>
                  <span className={`text-xs tabular-nums ${seoDescLen > 160 ? "text-amber-600" : "text-muted-foreground"}`}>{seoDescLen}/160</span>
                </div>
                <Textarea
                  id="seoDesc"
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder={excerpt || "Falls back to excerpt"}
                  rows={3}
                  maxLength={300}
                />
              </div>
              {/* Google preview */}
              <div className="rounded-md border p-3 bg-muted/30">
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Link2 className="size-3" /> Search preview</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-500 truncate">ronyhossain.com › articles › {slug || "..."}</p>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-400 line-clamp-1">{seoTitle || title || "Your article title"}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{seoDescription || excerpt || "Your excerpt or SEO description appears here."}</p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Full-screen preview overlay */}
      {previewFull && (
        <ArticlePreviewFull
          data={previewData}
          onClose={() => setPreviewFull(false)}
          onPublish={() => {
            setPreviewFull(false);
            save("PUBLISHED");
          }}
          onSaveDraft={() => {
            setPreviewFull(false);
            save("DRAFT");
          }}
        />
      )}
    </div>
  );
}

function formatTimeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

// =====================
// SEO Analysis Component
// =====================
type Check = {
  label: string;
  status: "good" | "ok" | "bad";
  detail?: string;
};

function SeoAnalysis({
  keyword,
  title,
  slug,
  excerpt,
  content,
  seoTitle,
  seoDescription,
  wordCount,
}: {
  keyword: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  wordCount: number;
}) {
  const kw = keyword.trim().toLowerCase();

  if (!kw) {
    return (
      <div className="rounded-md border border-dashed p-3 text-center">
        <p className="text-xs text-muted-foreground">
          Enter a focus keyword to see SEO analysis.
        </p>
      </div>
    );
  }

  const lowerTitle = title.toLowerCase();
  const lowerSlug = slug.toLowerCase();
  const lowerExcerpt = excerpt.toLowerCase();
  const lowerContent = content.toLowerCase();
  const lowerSeoTitle = seoTitle.toLowerCase();
  const lowerSeoDesc = seoDescription.toLowerCase();

  // Count keyword occurrences in content
  const contentOccurrences = lowerContent.split(kw).length - 1;
  const wordCountForDensity = Math.max(wordCount, 1);
  const density = (contentOccurrences * kw.split(/\s+/).length / wordCountForDensity) * 100;

  // First paragraph (after first heading, or first text block)
  const firstParagraph = content.split("\n\n").find(p => !p.startsWith("#") && p.trim().length > 20) || "";
  const keywordInFirstParagraph = firstParagraph.toLowerCase().includes(kw);

  // Keyword word count
  const keywordWordCount = kw.split(/\s+/).filter(Boolean).length;

  // Headings
  const headings = content.match(/^#{2,3}\s+.+$/gm) || [];
  const keywordInHeadings = headings.some(h => h.toLowerCase().includes(kw));

  const checks: Check[] = [
    {
      label: "Keyword in title",
      status: lowerTitle.includes(kw) ? "good" : "bad",
      detail: lowerTitle.includes(kw) ? "Found in title" : "Add the keyword to your title",
    },
    {
      label: "Keyword in URL slug",
      status: lowerSlug.includes(kw.replace(/\s+/g, "-")) ? "good" : "bad",
      detail: lowerSlug.includes(kw.replace(/\s+/g, "-")) ? "Found in slug" : "Add the keyword to the slug",
    },
    {
      label: "Keyword in excerpt",
      status: lowerExcerpt.includes(kw) ? "good" : "bad",
      detail: lowerExcerpt.includes(kw) ? "Found in excerpt" : "Add the keyword to the excerpt",
    },
    {
      label: "Keyword in SEO title",
      status: lowerSeoTitle.includes(kw) ? "good" : (seoTitle ? "bad" : "ok"),
      detail: lowerSeoTitle.includes(kw)
        ? "Found in SEO title"
        : seoTitle
          ? "Add keyword to SEO title"
          : "Set a custom SEO title with the keyword",
    },
    {
      label: "Keyword in SEO description",
      status: lowerSeoDesc.includes(kw) ? "good" : (seoDescription ? "bad" : "ok"),
      detail: lowerSeoDesc.includes(kw)
        ? "Found in description"
        : seoDescription
          ? "Add keyword to SEO description"
          : "Set a custom SEO description with the keyword",
    },
    {
      label: "Keyword in first paragraph",
      status: keywordInFirstParagraph ? "good" : "bad",
      detail: keywordInFirstParagraph ? "Found in intro" : "Use the keyword early in the article",
    },
    {
      label: "Keyword in headings",
      status: keywordInHeadings ? "good" : (headings.length > 0 ? "ok" : "ok"),
      detail: keywordInHeadings
        ? "Found in H2/H3"
        : headings.length > 0
          ? "Not in any heading — consider adding it"
          : "Add H2/H3 headings with the keyword",
    },
    {
      label: "Keyword density",
      status: density >= 0.5 && density <= 2.5 ? "good" : density < 0.5 ? "bad" : "bad",
      detail: `${contentOccurrences} occurrence${contentOccurrences === 1 ? "" : "s"} · ${density.toFixed(1)}% density ${
        density < 0.5 ? "(too low — use it more)" : density > 2.5 ? "(too high — looks spammy)" : "(good range)"
      }`,
    },
    {
      label: "Content length",
      status: wordCount >= 300 ? "good" : wordCount >= 150 ? "ok" : "bad",
      detail: `${wordCount} words ${wordCount < 300 ? "(aim for 300+ words)" : ""}`,
    },
    {
      label: "Keyword length",
      status: keywordWordCount >= 1 && keywordWordCount <= 4 ? "good" : "ok",
      detail: `${keywordWordCount} word${keywordWordCount === 1 ? "" : "s"} ${
        keywordWordCount > 4 ? "(long-tail is good, but 1-4 words is ideal)" : ""
      }`,
    },
  ];

  const goodCount = checks.filter(c => c.status === "good").length;
  const okCount = checks.filter(c => c.status === "ok").length;
  const badCount = checks.filter(c => c.status === "bad").length;
  const totalChecks = checks.length;
  const score = Math.round(((goodCount + okCount * 0.5) / totalChecks) * 100);
  const scoreColor = score >= 80 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-destructive";
  const scoreBg = score >= 80 ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800" : score >= 50 ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" : "bg-destructive/5 border-destructive/30";
  const scoreLabel = score >= 80 ? "Good" : score >= 50 ? "Needs work" : "Poor";

  return (
    <div className="space-y-2">
      {/* Score header */}
      <div className={`rounded-md border p-3 ${scoreBg}`}>
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">SEO score</p>
          <span className={`font-serif text-2xl font-bold ${scoreColor}`}>{score}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium ${scoreColor}`}>{scoreLabel}</span>
          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                score >= 80 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-destructive"
              }`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1">
          {goodCount} passed · {okCount} needs attention · {badCount} to fix
        </p>
      </div>

      {/* Checks list */}
      <div className="space-y-1">
        {checks.map((c, i) => (
          <div key={i} className="flex items-start gap-2 p-1.5 rounded text-xs">
            {c.status === "good" ? (
              <Check className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
            ) : c.status === "ok" ? (
              <AlertCircle className="size-3.5 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <X className="size-3.5 text-destructive shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <span className={`font-medium ${c.status === "good" ? "text-foreground" : c.status === "ok" ? "text-amber-700 dark:text-amber-400" : "text-destructive"}`}>
                {c.label}
              </span>
              {c.detail && (
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{c.detail}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
