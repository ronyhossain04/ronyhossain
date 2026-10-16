import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { createUniqueArticleSlug } from "@/lib/article-slug";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  slug: z.string().min(3).max(200).optional(),
  excerpt: z.string().min(10).max(500).optional(),
  content: z.string().min(10).optional(),
  categoryId: z.string().min(1).optional(),
  coverImage: z.string().url().optional().or(z.literal("")).optional(),
  imageAlt: z.string().optional(),
  tags: z.string().optional(),
  focusKeyword: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  readMinutes: z.number().int().min(1).max(120).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).optional(),
  featured: z.boolean().optional(),
});

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const article = await db.article.findUnique({ where: { id }, include: { category: true } });
  if (!article) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ article });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }
  const d = parsed.data;

  const existing = await db.article.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const normalizedSlug = d.slug ? await createUniqueArticleSlug(d.slug, id) : undefined;

  const data: any = { ...d };
  if (normalizedSlug) data.slug = normalizedSlug;
  if (d.coverImage === "") data.coverImage = null;

  // If publishing for the first time, set publishedAt
  if (d.status === "PUBLISHED" && existing.status !== "PUBLISHED" && !existing.publishedAt) {
    data.publishedAt = new Date();
  }

  const article = await db.article.update({ where: { id }, data, include: { category: true } });
  return NextResponse.json({ article });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await db.article.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
