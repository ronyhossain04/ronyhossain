import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await db.article.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!article || article.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // related: same category, different slug, limit 3
  const related = await db.article.findMany({
    where: {
      status: "PUBLISHED",
      categoryId: article.categoryId,
      slug: { not: article.slug },
    },
    take: 3,
    orderBy: { publishedAt: "desc" },
    include: { category: true },
  });

  return NextResponse.json({
    article: {
      ...article,
      tags: article.tags,
      category: article.category ? { name: article.category.name, slug: article.category.slug, color: article.category.color, description: article.category.description } : null,
    },
    related: related.map(a => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      coverImage: a.coverImage,
      imageAlt: a.imageAlt,
      readMinutes: a.readMinutes,
      publishedAt: a.publishedAt,
      category: a.category ? { name: a.category.name, slug: a.category.slug, color: a.category.color } : null,
    })),
  });
}
