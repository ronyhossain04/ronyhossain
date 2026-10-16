export type ArticleHeading = {
  level: number;
  text: string;
  id: string;
};

export function createHeadingIdGenerator() {
  const occurrences = new Map<string, number>();

  return (text: string) => {
    const baseId = text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
    const occurrence = occurrences.get(baseId) ?? 0;
    occurrences.set(baseId, occurrence + 1);
    return occurrence === 0 ? baseId : `${baseId}-${occurrence + 1}`;
  };
}

export function buildArticleToc(content: string): ArticleHeading[] {
  const nextHeadingId = createHeadingIdGenerator();
  const toc: ArticleHeading[] = [];

  for (const line of content.split("\n")) {
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (!match) continue;

    const text = match[2].trim();
    toc.push({
      level: match[1].length,
      text,
      id: nextHeadingId(text),
    });
  }

  return toc;
}
