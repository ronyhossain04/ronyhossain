"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export type ArticleCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  imageAlt: string | null;
  tags?: string | null;
  featured?: boolean;
  authorName?: string | null;
  readMinutes: number;
  publishedAt: string | null;
  category: { name: string; slug: string; color: string | null } | null;
};

function formatDate(d: string | null) {
  if (!d) return "";
  try {
    return format(new Date(d), "MMM d, yyyy");
  } catch {
    return "";
  }
}

export function ArticleCard({
  article,
  onOpen,
  className,
  variant = "default",
}: {
  article: ArticleCardData;
  onOpen: (slug: string) => void;
  className?: string;
  variant?: "default" | "compact" | "featured";
}) {
  const cat = article.category;
  const handleOpen = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      onOpen(article.slug);
    }
  };

  if (variant === "featured") {
    return (
      <Link
        href={`/articles/${encodeURIComponent(article.slug)}`}
        onClick={handleOpen}
        className={cn(
          "group relative block overflow-hidden rounded-2xl bg-card border border-border/60 shadow-sm hover:shadow-lg transition-all",
          className
        )}
      >
        <div className="grid md:grid-cols-2 gap-0">
          <div className="relative aspect-[16/10] md:aspect-auto md:h-full overflow-hidden bg-muted">
            {article.coverImage && (
              <Image
                src={article.coverImage}
                alt={article.imageAlt || article.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </div>
          <div className="p-6 md:p-8 flex flex-col justify-center">
            {cat && (
              <Badge
                variant="secondary"
                className="self-start mb-3 font-medium"
                style={cat.color ? { backgroundColor: `${cat.color}20`, color: cat.color, borderColor: `${cat.color}40` } : undefined}
              >
                {cat.name}
              </Badge>
            )}
            <h2 className="font-serif text-2xl md:text-3xl font-bold leading-tight mb-3 group-hover:text-primary transition-colors">
              {article.title}
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4 line-clamp-3">
              {article.excerpt}
            </p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{formatDate(article.publishedAt)}</span>
              <span className="size-1 rounded-full bg-muted-foreground/40" />
              <span className="flex items-center gap-1">
                <Clock className="size-3" /> {article.readMinutes} min read
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link
        href={`/articles/${encodeURIComponent(article.slug)}`}
        onClick={handleOpen}
        className={cn("group flex gap-3", className)}
      >
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          {article.coverImage && (
            <Image
              src={article.coverImage}
              alt={article.imageAlt || article.title}
              fill
              sizes="80px"
              className="object-cover transition-transform group-hover:scale-110"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          {cat && (
            <span className="text-[11px] font-medium uppercase tracking-wide" style={{ color: cat.color || undefined }}>
              {cat.name}
            </span>
          )}
          <h3 className="font-serif font-semibold text-sm leading-snug mt-1 line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">{formatDate(article.publishedAt)}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/articles/${encodeURIComponent(article.slug)}`}
      onClick={handleOpen}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl bg-card border border-border/60 hover:border-border hover:shadow-md transition-all",
        className
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {article.coverImage && (
          <Image
            src={article.coverImage}
            alt={article.imageAlt || article.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {cat && (
          <Badge
            variant="secondary"
            className="absolute top-3 left-3 backdrop-blur-md bg-background/80 text-foreground border-border/40"
            style={cat.color ? { color: cat.color } : undefined}
          >
            {cat.name}
          </Badge>
        )}
      </div>
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-serif text-lg font-bold leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {article.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3 flex-1">
          {article.excerpt}
        </p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{formatDate(article.publishedAt)}</span>
          <span className="size-1 rounded-full bg-muted-foreground/40" />
          <span className="flex items-center gap-1">
            <Clock className="size-3" /> {article.readMinutes} min
          </span>
        </div>
      </div>
    </Link>
  );
}
