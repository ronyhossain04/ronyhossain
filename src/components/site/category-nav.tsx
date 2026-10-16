"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type CategoryData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  articleCount: number;
  createdAt?: string;
};

export function CategoryNav({
  categories,
  active,
  onSelect,
}: {
  categories: CategoryData[];
  active: string | null; // slug or null for "All"
  onSelect: (slug: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 items-center">
      <button
        onClick={() => onSelect(null)}
        className={cn(
          "px-4 py-2 rounded-full text-sm font-medium transition-colors border",
          active === null
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-card border-border/60 hover:border-border text-foreground"
        )}
      >
        All articles
      </button>
      {categories.map((c) => {
        const isActive = active === c.slug;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c.slug)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium transition-colors border flex items-center gap-2",
              isActive
                ? "text-white border-transparent"
                : "bg-card border-border/60 hover:border-border text-foreground"
            )}
            style={isActive && c.color ? { backgroundColor: c.color, borderColor: c.color } : undefined}
          >
            {c.name}
            <span
              className={cn(
                "text-[10px] tabular-nums rounded-full px-1.5 py-0.5",
                isActive ? "bg-white/20" : "bg-muted text-muted-foreground"
              )}
            >
              {c.articleCount}
            </span>
          </button>
        );
      })}
    </div>
  );
}
