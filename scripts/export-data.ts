// Export all data from SQLite database to JSON for migration to PostgreSQL/Supabase
import { db } from "@/lib/db";
import fs from "fs";

async function exportData() {
  console.log("Exporting database to JSON...");

  const [admins, categories, articles] = await Promise.all([
    db.admin.findMany(),
    db.category.findMany(),
    db.article.findMany(),
  ]);

  const data = {
    exportedAt: new Date().toISOString(),
    counts: {
      admins: admins.length,
      categories: categories.length,
      articles: articles.length,
    },
    admins: admins.map(a => ({
      email: a.email,
      // Note: password hash is included so you don't need to re-set passwords
      password: a.password,
      name: a.name,
      role: a.role,
    })),
    categories: categories.map(c => ({
      name: c.name,
      slug: c.slug,
      description: c.description,
      color: c.color,
    })),
    articles: articles.map(a => ({
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      content: a.content,
      coverImage: a.coverImage,
      imageAlt: a.imageAlt,
      status: a.status,
      tags: a.tags,
      focusKeyword: a.focusKeyword,
      seoTitle: a.seoTitle,
      seoDescription: a.seoDescription,
      readMinutes: a.readMinutes,
      featured: a.featured,
      authorName: a.authorName,
      publishedAt: a.publishedAt,
      categoryName: null as string | null, // will be filled below
    })),
  };

  // Map categoryId to categoryName for import
  const catMap = new Map(categories.map(c => [c.id, c.name]));
  data.articles = data.articles.map(a => {
    const article = articles.find(ar => ar.slug === a.slug);
    if (article) {
      a.categoryName = catMap.get(article.categoryId) || null;
    }
    return a;
  });

  const outputPath = "download/db-export.json";
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));

  console.log(`✅ Exported to ${outputPath}`);
  console.log(`   ${data.counts.admins} admins`);
  console.log(`   ${data.counts.categories} categories`);
  console.log(`   ${data.counts.articles} articles`);
  console.log("");
  console.log("To import to PostgreSQL/Supabase:");
  console.log("1. Change DATABASE_URL to your Supabase URL in .env");
  console.log("2. Change prisma/schema.prisma provider to 'postgresql'");
  console.log("3. Run: bun run db:push");
  console.log("4. Run: bun run scripts/import-data.ts");
}

exportData()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
