import { FORMAT_LABELS } from "@/lib/format";
import type { AnimeFormat } from "@/generated/prisma/client";

export const RSS_FEED_LIMIT = 50;

const DEFAULT_SITE_URL = "http://localhost:3000";

export interface RssAnimeItem {
  slug: string;
  title: string;
  japaneseTitle?: string | null;
  synopsis?: string | null;
  year?: number | null;
  format: AnimeFormat | string;
  updatedAt: Date | string;
  studio?: { name: string } | null;
  era?: { name: string } | null;
  genres?: Array<{ name: string }>;
}

function normalizeSiteUrl(siteUrl?: string): string {
  const raw =
    siteUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

/** Escape special XML characters and strip invalid XML 1.0 control chars. */
export function escapeXml(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822Date(value: Date | string | undefined, fallback: Date): string {
  if (!value) return fallback.toUTCString();
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime())
    ? fallback.toUTCString()
    : parsed.toUTCString();
}

function formatItemTitle(item: RssAnimeItem): string {
  return item.year ? `${item.title} (${item.year})` : item.title;
}

function formatItemDescription(item: RssAnimeItem): string {
  const formatLabel =
    FORMAT_LABELS[item.format as AnimeFormat] ?? String(item.format);
  const metaParts = [
    item.japaneseTitle?.trim(),
    formatLabel,
    item.studio?.name ? `Studio: ${item.studio.name}` : null,
    item.era?.name ? `Era: ${item.era.name}` : null,
  ].filter(Boolean);

  const synopsis = item.synopsis?.trim();
  if (synopsis) {
    return metaParts.length > 0
      ? `${synopsis} [${metaParts.join(" · ")}]`
      : synopsis;
  }

  return `${item.title}${metaParts.length > 0 ? ` — ${metaParts.join(" · ")}` : ""}`;
}

function collectCategories(item: RssAnimeItem): string[] {
  const seen = new Set<string>();
  const categories: string[] = [];
  const formatLabel =
    FORMAT_LABELS[item.format as AnimeFormat] ?? String(item.format);

  for (const raw of [
    formatLabel,
    item.era?.name,
    ...(item.genres?.map((g) => g.name) ?? []),
  ]) {
    const clean = raw?.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      categories.push(clean);
    }
  }
  return categories;
}

/** Build an RSS 2.0 XML document for recently updated anime records. */
export function buildRssFeedXml(
  items: RssAnimeItem[],
  siteUrl?: string,
  now = new Date()
): string {
  const baseUrl = normalizeSiteUrl(siteUrl);
  const feedUrl = `${baseUrl}/feed.xml`;
  const limitedItems = items.slice(0, RSS_FEED_LIMIT);
  const lastBuildDate = toRfc822Date(limitedItems[0]?.updatedAt, now);

  const itemsXml = limitedItems
    .map((item) => {
      const link = `${baseUrl}/anime/${encodeURIComponent(item.slug)}`;
      const categoriesXml = collectCategories(item)
        .map((cat) => `      <category>${escapeXml(cat)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(formatItemTitle(item))}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(toRfc822Date(item.updatedAt, now))}</pubDate>`,
        `      <description>${escapeXml(formatItemDescription(item))}</description>`,
        categoriesXml,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Anime Archive — Recently Updated Works</title>",
    `    <link>${escapeXml(baseUrl)}</link>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    "    <description>Recently updated records from Anime Archive, a digital museum of Japanese animation history.</description>",
    "    <language>en-us</language>",
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    itemsXml,
    "  </channel>",
    "</rss>",
  ].filter(Boolean);

  return `${lines.join("\n")}\n`;
}
