import { db } from "@/lib/db";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

export async function createUniqueArticleSlug(value: string, excludeId?: string) {
  const baseSlug = slugify(value) || "article";
  let slug = baseSlug;
  let suffix = 2;

  while (
    await db.article.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}
