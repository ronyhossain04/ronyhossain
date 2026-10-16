import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { createUniqueArticleSlug } from "@/lib/article-slug";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z.string().min(3).max(200).optional(),
  excerpt: z.string().min(10).max(500),
  content: z.string().min(10),
  categoryId: z.string().min(1),
  coverImage: z.string().url().optional().or(z.literal("")),
  imageAlt: z.string().optional(),
  tags: z.string().optional(),
  focusKeyword: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  readMinutes: z.number().int().min(1).max(120).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).optional(),
  featured: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const status = sp.get("status");
  const q = sp.get("q");
  const slug = sp.get("slug");

  const where: any = {};
  if (status) where.status = status;
  if (slug) where.slug = slug;
  else if (q) where.OR = [{ title: { contains: q } }, { slug: { contains: q } }];

  const articles = await db.article.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: { category: true },
    take: 100,
  });

  return NextResponse.json({
    articles: articles.map(a => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      status: a.status,
      featured: a.featured,
      coverImage: a.coverImage,
      imageAlt: a.imageAlt,
      tags: a.tags,
      seoTitle: a.seoTitle,
      seoDescription: a.seoDescription,
      focusKeyword: a.focusKeyword,
      readMinutes: a.readMinutes,
      authorName: a.authorName,
      publishedAt: a.publishedAt,
      updatedAt: a.updatedAt,
      createdAt: a.createdAt,
      category: a.category ? { id: a.category.id, name: a.category.name, slug: a.category.slug, color: a.category.color } : null,
    })),
  });
}

export async function POST(req: NextRequest) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;
  const slug = await createUniqueArticleSlug(d.slug || d.title);

  const article = await db.article.create({
    data: {
      title: d.title,
      slug,
      excerpt: d.excerpt,
      content: d.content,
      categoryId: d.categoryId,
      coverImage: d.coverImage || null,
      imageAlt: d.imageAlt || null,
      tags: d.tags || null,
      focusKeyword: d.focusKeyword || null,
      seoTitle: d.seoTitle || null,
      seoDescription: d.seoDescription || null,
      readMinutes: d.readMinutes ?? 5,
      status: d.status ?? "DRAFT",
      featured: d.featured ?? false,
      authorName: admin.name,
      publishedAt: (d.status === "PUBLISHED") ? new Date() : null,
    },
    include: { category: true },
  });
  return NextResponse.json({ article });
}
