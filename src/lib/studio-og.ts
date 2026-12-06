import { pluralize, truncate } from "@/lib/utils";

export const STUDIO_OG_SIZE = { width: 1200, height: 630 } as const;

export interface StudioOgAnime {
  title: string;
  year: number | null;
  averageRating: number;
}

export interface StudioOgInput {
  slug: string;
  name: string;
  japaneseName?: string | null;
  foundedYear?: number | null;
  headquarters?: string | null;
  status?: string | null;
  anime: StudioOgAnime[];
}

export interface StudioOgData {
  title: string;
  titleSize: number;
  japaneseName: string | null;
  eyebrow: string;
  yearsLabel: string;
  catalogLabel: string;
  statusLabel: string | null;
  statusTone: "ok" | "warn" | "neutral";
  featuredWorks: string[];
  footerYears: string;
}

/** Choose a display font size that keeps long studio names inside the 1200x630 card. */
export function getStudioTitleSize(name: string): number {
  if (name.length > 34) return 46;
  if (name.length > 26) return 56;
  if (name.length > 18) return 66;
  return 78;
}

/** Format a studio's active or historical year span from founded year, status, and catalog years. */
export function formatStudioYears(
  foundedYear: number | null | undefined,
  status: string | null | undefined,
  animeYears: Array<number | null | undefined>
): string {
  if (typeof foundedYear === "number" && Number.isFinite(foundedYear)) {
    const trimmedStatus = status?.trim() ?? "";
    const isClosed = /\b(defunct|dissolved|closed)\b/i.test(trimmedStatus);
    if (isClosed) {
      const yearMatches = trimmedStatus.match(/(?:19|20)\d{2}/g) ?? [];
      const endYear = yearMatches
        .map((y) => Number.parseInt(y, 10))
        .find((y) => y >= foundedYear);
      return endYear ? `${foundedYear} — ${endYear}` : `${foundedYear} — DEFUNCT`;
    }
    return `${foundedYear} — PRESENT`;
  }

  const validYears = animeYears.filter(
    (y): y is number => typeof y === "number" && Number.isFinite(y)
  );
  if (validYears.length > 0) {
    const minYear = Math.min(...validYears);
    const maxYear = Math.max(...validYears);
    return minYear === maxYear ? String(minYear) : `${minYear} — ${maxYear}`;
  }

  return "ARCHIVE RECORD";
}

/** Normalize verbose studio status strings into a concise badge label and tone. */
export function formatStudioStatus(status: string | null | undefined): {
  statusLabel: string | null;
  statusTone: "ok" | "warn" | "neutral";
} {
  const trimmed = status?.trim();
  if (!trimmed) return { statusLabel: null, statusTone: "neutral" };

  if (/^active\b/i.test(trimmed)) return { statusLabel: "Active", statusTone: "ok" };
  if (/^defunct\b/i.test(trimmed)) return { statusLabel: "Defunct", statusTone: "warn" };
  if (/^dissolved\b/i.test(trimmed)) return { statusLabel: "Dissolved", statusTone: "warn" };
  if (/^revived\b/i.test(trimmed)) return { statusLabel: "Revived", statusTone: "ok" };

  const concise = trimmed.split(/[;(]/)[0]?.trim() || trimmed;
  return { statusLabel: truncate(concise, 24), statusTone: "neutral" };
}

/** Build normalized display fields for the studio Open Graph image. */
export function buildStudioOgData(studio: StudioOgInput): StudioOgData {
  const yearsLabel = formatStudioYears(
    studio.foundedYear,
    studio.status,
    studio.anime.map((a) => a.year)
  );
  const { statusLabel, statusTone } = formatStudioStatus(studio.status);
  const catalogCount = studio.anime.length;
  const featuredWorks = [...studio.anime]
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 4)
    .map((a) => truncate(a.title, 28));

  return {
    title: studio.name,
    titleSize: getStudioTitleSize(studio.name),
    japaneseName: studio.japaneseName?.trim() || null,
    eyebrow: studio.headquarters?.trim() || "ANIMATION STUDIO",
    yearsLabel,
    catalogLabel: `${catalogCount} ${pluralize(catalogCount, "WORK")}`.toUpperCase(),
    statusLabel,
    statusTone,
    featuredWorks,
    footerYears: yearsLabel === "ARCHIVE RECORD" ? "1917 — PRESENT" : yearsLabel,
  };
}

/** Build Next.js generateImageMetadata descriptors for a studio route. */
export function buildStudioImageMetadata(
  studio: Pick<StudioOgInput, "name"> | null | undefined
) {
  if (!studio) return [];
  return [
    {
      id: "default",
      alt: `${studio.name} — Anime Archive`,
      ...STUDIO_OG_SIZE,
      contentType: "image/png",
    },
  ];
}
