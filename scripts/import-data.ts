// Import data from JSON export into PostgreSQL/Supabase
// Usage: bun run scripts/import-data.ts
//
// Prerequisites:
// 1. DATABASE_URL must point to your PostgreSQL/Supabase database
// 2. prisma/schema.prisma provider must be "postgresql"
// 3. Run `bun run db:push` first to create tables
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import fs from "fs";

async function importData() {
  const exportPath = "download/db-export.json";

  if (!fs.existsSync(exportPath)) {
    console.error("❌ export file not found. Run `bun run scripts/export-data.ts` first.");
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(exportPath, "utf-8"));
  console.log(`Importing data from ${exportPath}...`);
  console.log(`  ${data.counts.admins} admins`);
  console.log(`  ${data.counts.categories} categories`);
  console.log(`  ${data.counts.articles} articles`);
  console.log("");

  // Import admins
  const configuredEmail = process.env.ADMIN_EMAIL;
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (data.admins.length > 0 && (!configuredEmail || !configuredPassword)) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before importing admin accounts.");
  }
  for (const [index, a] of data.admins.entries()) {
    const email = index === 0 ? configuredEmail ?? a.email : a.email;
    const existing = await db.admin.findUnique({ where: { email } });
    if (!existing) {
      const password = index === 0 && configuredPassword
        ? await hashPassword(configuredPassword)
        : a.password;
      await db.admin.create({
        data: {
          email,
          password,
          name: a.name,
          role: a.role,
        },
      });
      console.log(`  ✅ Admin: ${email}`);
    } else {
      console.log(`  ⏭️  Admin already exists: ${email}`);
    }
  }

  // Import categories
  const catMap = new Map<string, string>(); // name -> id
  for (const c of data.categories) {
    const existing = await db.category.findUnique({ where: { slug: c.slug } });
    if (!existing) {
      const created = await db.category.create({ data: c });
      catMap.set(c.name, created.id);
      console.log(`  ✅ Category: ${c.name}`);
    } else {
      catMap.set(c.name, existing.id);
      console.log(`  ⏭️  Category already exists: ${c.name}`);
    }
  }

  // Import articles
  for (const a of data.articles) {
    const existing = await db.article.findUnique({ where: { slug: a.slug } });
    if (existing) {
      console.log(`  ⏭️  Article already exists: ${a.slug}`);
      continue;
    }

    const categoryId = a.categoryName ? catMap.get(a.categoryName) : null;
    if (!categoryId) {
      console.log(`  ⚠️  Skipping "${a.slug}" — category "${a.categoryName}" not found`);
      continue;
    }

    await db.article.create({
      data: {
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
        publishedAt: a.publishedAt ? new Date(a.publishedAt) : null,
        categoryId,
      },
    });
    console.log(`  ✅ Article: ${a.slug}`);
  }

  console.log("");
  console.log("🎉 Import complete!");
}

importData()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
