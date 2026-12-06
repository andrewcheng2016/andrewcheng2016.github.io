export interface ArticleHeading {
  id: string;
  level: number;
  title: string;
}

function stripInlineMarkdown(value: string) {
  return value
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~$]/g, "")
    .trim();
}

export function slugifyHeading(value: string) {
  return stripInlineMarkdown(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function getArticleHeadings(content: string): ArticleHeading[] {
  const occurrences = new Map<string, number>();
  const headings: ArticleHeading[] = [];
  const pattern = /^(#{1,3})[ \t]+(.+?)\s*#*\s*$/gm;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(content)) !== null) {
    const title = stripInlineMarkdown(match[2]);
    const baseId = slugifyHeading(title) || "section";
    const occurrence = occurrences.get(baseId) ?? 0;
    occurrences.set(baseId, occurrence + 1);
    headings.push({
      id: occurrence === 0 ? baseId : `${baseId}-${occurrence}`,
      level: match[1].length,
      title,
    });
  }

  return headings;
}

export function countWords(content: string) {
  const text = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\$\$?[\s\S]*?\$\$?/g, " ")
    .replace(/[#>*_`~]/g, " ");
  const cjkCharacters = text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu)?.length ?? 0;
  const nonCjkWords = text
    .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, " ")
    .match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  return cjkCharacters + nonCjkWords;
}

export function estimateReadingMinutes(content: string) {
  return Math.max(1, Math.ceil(countWords(content) / 220));
}
