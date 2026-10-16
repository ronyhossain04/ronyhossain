"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { format } from "date-fns";
import type { ArticleCardData } from "./article-card";

export function Hero({
  article,
  onOpen,
}: {
  article: ArticleCardData;
  onOpen: (slug: string) => void;
}) {
  const cat = article.category;
  return (
    <section className="border-b border-border/60 bg-gradient-to-b from-accent/40 via-background to-background">
      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground">
          <Sparkles className="size-4 text-primary" />
          <span className="font-medium">Featured article</span>
        </div>
        <article className="grid lg:grid-cols-12 gap-6 lg:gap-10 group">
          <Link
            href={`/articles/${encodeURIComponent(article.slug)}`}
            onClick={(event) => {
              if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                onOpen(article.slug);
              }
            }}
            aria-label={`Read ${article.title}`}
            className="lg:col-span-7 relative block aspect-[16/10] lg:aspect-[16/11] overflow-hidden rounded-2xl bg-muted shadow-sm"
          >
            {article.coverImage && (
              <Image
                src={article.coverImage}
                alt={article.imageAlt || article.title}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            )}
            {cat && (
              <Badge
                variant="secondary"
                className="absolute top-4 left-4 backdrop-blur-md bg-background/85 border-border/40"
                style={cat.color ? { color: cat.color } : undefined}
              >
                {cat.name}
              </Badge>
            )}
          </Link>
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
              <span>{article.publishedAt ? format(new Date(article.publishedAt), "MMMM d, yyyy") : ""}</span>
              <span className="size-1 rounded-full bg-muted-foreground/40" />
              <span>{article.readMinutes} min read</span>
            </div>
            <Link
              href={`/articles/${encodeURIComponent(article.slug)}`}
              onClick={(event) => {
                if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  event.preventDefault();
                  onOpen(article.slug);
                }
              }}
              className="block font-serif text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] mb-4 tracking-tight group-hover:text-primary transition-colors"
            >
              <h1>{article.title}</h1>
            </Link>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6 line-clamp-4">
              {article.excerpt}
            </p>
            <div className="flex items-center gap-3">
              <Button asChild size="lg" className="gap-2 group">
                <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
                  Read article
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <span className="text-sm text-muted-foreground">by {article.authorName || "Rony Hossain"}</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
