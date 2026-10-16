import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site-config";
import { ArticleRoute } from "@/components/site/article-route";

const getPublishedArticle = cache(async (slug: string) => {
  const article = await db.article.findUnique({
    where: { slug },
    include: { category: true },
  });

  return article?.status === "PUBLISHED" ? article : null;
});

function absoluteImageUrl(image: string) {
  try {
    return new URL(image, SITE_URL).toString();
  } catch (error) {
    if (error instanceof TypeError) return undefined;
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) {
    return {
      title: "Article not found",
      robots: { index: false, follow: false },
    };
  }

  const url = `${SITE_URL}/articles/${article.slug}`;
  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.excerpt;
  const image = article.coverImage ? absoluteImageUrl(article.coverImage) : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      ...(image ? { images: [{ url: image, alt: article.imageAlt || article.title }] } : {}),
      ...(article.publishedAt ? { publishedTime: article.publishedAt.toISOString() } : {}),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.authorName],
      siteName: "Rony Hossain",
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);

  if (!article) notFound();

  const relatedArticles = await db.article.findMany({
    where: {
      status: "PUBLISHED",
      categoryId: article.categoryId,
      slug: { not: article.slug },
    },
    take: 3,
    orderBy: { publishedAt: "desc" },
    include: { category: true },
  });

  const articleData = {
    ...article,
    publishedAt: article.publishedAt?.toISOString() ?? null,
    updatedAt: article.updatedAt.toISOString(),
    category: article.category
      ? {
          name: article.category.name,
          slug: article.category.slug,
          color: article.category.color,
          description: article.category.description,
        }
      : null,
  };

  const relatedData = relatedArticles.map((related) => ({
    id: related.id,
    title: related.title,
    slug: related.slug,
    excerpt: related.excerpt,
    coverImage: related.coverImage,
    imageAlt: related.imageAlt,
    readMinutes: related.readMinutes,
    publishedAt: related.publishedAt?.toISOString() ?? null,
    category: related.category
      ? {
          name: related.category.name,
          slug: related.category.slug,
          color: related.category.color,
        }
      : null,
  }));

  return (
    <ArticleRoute
      key={article.slug}
      article={articleData}
      related={relatedData}
    />
  );
}
