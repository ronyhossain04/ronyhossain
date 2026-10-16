import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category");
  const q = sp.get("q")?.trim();
  const limit = Math.min(Number(sp.get("limit") || 12), 50);
  const featured = sp.get("featured") === "true";

  const where: any = { status: "PUBLISHED" };
  if (category) {
    const cat = await db.category.findUnique({ where: { slug: category } });
    if (cat) where.categoryId = cat.id;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { excerpt: { contains: q, mode: "insensitive" } },
      { content: { contains: q, mode: "insensitive" } },
      { tags: { contains: q, mode: "insensitive" } },
    ];
  }
  if (featured) where.featured = true;

  const articles = await db.article.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    take: limit,
    include: { category: true },
  });

  return NextResponse.json({
    articles: articles.map(a => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      coverImage: a.coverImage,
      imageAlt: a.imageAlt,
      tags: a.tags,
      readMinutes: a.readMinutes,
      featured: a.featured,
      authorName: a.authorName,
      publishedAt: a.publishedAt,
      category: a.category ? { name: a.category.name, slug: a.category.slug, color: a.category.color } : null,
    })),
  });
}
