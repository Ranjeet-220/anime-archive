import type { AnimeFormat } from "@/generated/prisma/client";

export interface AnimeJsonLdInput {
  slug: string;
  title: string;
  japaneseTitle?: string | null;
  synopsis?: string | null;
  year?: number | null;
  releaseDate?: Date | string | null;
  endDate?: Date | string | null;
  format: AnimeFormat | string;
  episodeCount?: number | null;
  duration?: number | null;
  averageRating?: number | null;
  ratingCount?: number | null;
  studio?: { slug: string; name: string } | null;
  creator?: { slug: string; name: string } | null;
  director?: { slug: string; name: string } | null;
  genres?: { name: string }[];
}

const DEFAULT_SITE_URL = "http://localhost:3000";

function normalizeBaseUrl(siteUrl?: string): string {
  const raw = siteUrl?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

function toIsoDate(value?: Date | string | null): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString().slice(0, 10);
}

function toAbsoluteImageUrl(imagePathOrUrl: string, baseUrl: string): string {
  if (/^https?:\/\//i.test(imagePathOrUrl)) return imagePathOrUrl;
  const path = imagePathOrUrl.startsWith("/") ? imagePathOrUrl : `/${imagePathOrUrl}`;
  return `${baseUrl}${path}`;
}

/**
 * Builds Schema.org BreadcrumbList JSON-LD for an anime detail page.
 */
export function buildAnimeBreadcrumbJsonLd(
  anime: Pick<AnimeJsonLdInput, "slug" | "title">,
  siteUrl?: string
) {
  const baseUrl = normalizeBaseUrl(siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
      { "@type": "ListItem", position: 2, name: "Anime", item: `${baseUrl}/anime` },
      {
        "@type": "ListItem",
        position: 3,
        name: anime.title,
        item: `${baseUrl}/anime/${anime.slug}`,
      },
    ],
  };
}

/**
 * Builds Schema.org Movie or TVSeries JSON-LD for an anime detail page.
 */
export function buildAnimeWorkJsonLd(
  anime: AnimeJsonLdInput,
  imagePathOrUrl: string,
  siteUrl?: string
) {
  const baseUrl = normalizeBaseUrl(siteUrl);
  const isMovie = anime.format === "MOVIE";
  const datePublished = toIsoDate(anime.releaseDate) ?? (anime.year ? String(anime.year) : undefined);
  const endDate = !isMovie ? toIsoDate(anime.endDate) : undefined;
  const genreNames = (anime.genres ?? []).map((g) => g.name).filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": isMovie ? "Movie" : "TVSeries",
    name: anime.title,
    ...(anime.japaneseTitle ? { alternateName: anime.japaneseTitle } : {}),
    url: `${baseUrl}/anime/${anime.slug}`,
    image: toAbsoluteImageUrl(imagePathOrUrl, baseUrl),
    ...(anime.synopsis ? { description: anime.synopsis } : {}),
    ...(datePublished ? { datePublished } : {}),
    ...(endDate ? { endDate } : {}),
    ...(!isMovie && anime.episodeCount && anime.episodeCount > 0
      ? { numberOfEpisodes: anime.episodeCount }
      : {}),
    ...(anime.duration && anime.duration > 0 ? { duration: `PT${anime.duration}M` } : {}),
    ...(genreNames.length > 0 ? { genre: genreNames } : {}),
    ...(anime.director
      ? {
          director: {
            "@type": "Person",
            name: anime.director.name,
            url: `${baseUrl}/creator/${anime.director.slug}`,
          },
        }
      : {}),
    ...(anime.creator
      ? {
          creator: {
            "@type": "Person",
            name: anime.creator.name,
            url: `${baseUrl}/creator/${anime.creator.slug}`,
          },
        }
      : {}),
    ...(anime.studio
      ? {
          productionCompany: {
            "@type": "Organization",
            name: anime.studio.name,
            url: `${baseUrl}/studio/${anime.studio.slug}`,
          },
        }
      : {}),
    ...(anime.ratingCount && anime.ratingCount > 0 && anime.averageRating && anime.averageRating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(anime.averageRating.toFixed(1)),
            ratingCount: anime.ratingCount,
            bestRating: 10,
            worstRating: 1,
          },
        }
      : {}),
  };
}

/**
 * Serializes JSON-LD safely for embedding inside a `<script type="application/ld+json">` tag.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
