import { db } from "@/lib/db";

async function cleanup() {
  console.log("Cleaning up test articles...");

  // Delete the test article created during browser testing
  const testSlugs = [
    "my-test-article-from-admin",
    "verify-landing-page-update-test",
    "test-article-from-enhanced-editor",
  ];

  for (const slug of testSlugs) {
    const deleted = await db.article.deleteMany({ where: { slug } });
    if (deleted.count > 0) {
      console.log(`  Deleted: ${slug}`);
    }
  }

  // Update existing real articles with focus keywords
  const updates = [
    {
      slug: "how-to-build-better-daily-habits",
      focusKeyword: "build better daily habits",
    },
    {
      slug: "getting-started-with-ai-tools",
      focusKeyword: "getting started with AI tools",
    },
    {
      slug: "personal-budgeting-without-spreadsheets",
      focusKeyword: "personal budgeting without spreadsheets",
    },
    {
      slug: "learning-a-new-skill-20-hour-method",
      focusKeyword: "learn a new skill 20 hours",
    },
    {
      slug: "indoor-plants-for-people-who-kill-everything",
      focusKeyword: "indoor plants for beginners",
    },
    {
      slug: "eating-your-way-through-a-new-city",
      focusKeyword: "eating in a new city",
    },
  ];

  for (const u of updates) {
    const result = await db.article.updateMany({
      where: { slug: u.slug },
      data: { focusKeyword: u.focusKeyword },
    });
    if (result.count > 0) {
      console.log(`  Updated focus keyword: ${u.slug} → "${u.focusKeyword}"`);
    }
  }

  const count = await db.article.count();
  console.log(`\nDone. ${count} articles in database.`);
}

cleanup()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
