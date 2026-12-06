import {
  OG_IMAGE_SIZE,
  buildOgImageMetadata,
  getOgTitleSize,
} from "@/lib/og";
import { pluralize, truncate } from "@/lib/utils";

export const CREATOR_OG_SIZE = OG_IMAGE_SIZE;

export interface CreatorOgWork {
  slug: string;
  title: string;
  averageRating: number;
}

export interface CreatorOgInput {
  slug: string;
  name: string;
  japaneseName?: string | null;
  role?: string | null;
  bornYear?: number | null;
  diedYear?: number | null;
  birthplace?: string | null;
  majorWorks?: string | null;
  directed?: CreatorOgWork[];
  created?: CreatorOgWork[];
  credits?: Array<{ anime: CreatorOgWork }>;
}

export interface CreatorOgData {
  name: string;
  titleSize: number;
  japaneseName: string | null;
  eyebrow: string;
  yearsLabel: string | null;
  roleLabel: string;
  worksCountLabel: string | null;
  majorWorks: string[];
  footerYears: string;
}

/** Format a creator's birth and death years for the OG badge and footer. */
export function formatCreatorYears(
  bornYear: number | null | undefined,
  diedYear: number | null | undefined
): string | null {
  const hasBorn = typeof bornYear === "number" && Number.isFinite(bornYear);
  const hasDied = typeof diedYear === "number" && Number.isFinite(diedYear);
  if (hasBorn && hasDied) return `${bornYear} — ${diedYear}`;
  if (hasBorn) return `B. ${bornYear}`;
  if (hasDied) return `D. ${diedYear}`;
  return null;
}

/** Collect unique filmography works sorted by rating descending. */
function collectUniqueWorks(person: CreatorOgInput): CreatorOgWork[] {
  const bySlug = new Map<string, CreatorOgWork>();
  const sources = [
    ...(person.directed ?? []),
    ...(person.created ?? []),
    ...(person.credits ?? []).map((c) => c.anime),
  ];
  for (const work of sources) {
    if (!bySlug.has(work.slug)) {
      bySlug.set(work.slug, work);
    }
  }
  return [...bySlug.values()].sort((a, b) => b.averageRating - a.averageRating);
}

/** Extract up to 4 concise major work titles from text or linked filmography. */
export function extractCreatorMajorWorks(person: CreatorOgInput): string[] {
  const rawText = person.majorWorks?.trim();
  if (rawText) {
    const parsed = rawText
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 4)
      .map((item) => truncate(item, 28));
    if (parsed.length > 0) return parsed;
  }

  return collectUniqueWorks(person)
    .slice(0, 4)
    .map((work) => truncate(work.title, 28));
}

/** Build normalized display fields for the creator Open Graph image. */
export function buildCreatorOgData(person: CreatorOgInput): CreatorOgData {
  const yearsLabel = formatCreatorYears(person.bornYear, person.diedYear);
  const uniqueWorks = collectUniqueWorks(person);
  const roleText = person.role?.trim();

  return {
    name: person.name,
    titleSize: getOgTitleSize(person.name),
    japaneseName: person.japaneseName?.trim() || null,
    eyebrow: person.birthplace?.trim() || "ANIME CREATOR",
    yearsLabel,
    roleLabel: roleText ? truncate(roleText, 38).toUpperCase() : "CREATOR",
    worksCountLabel:
      uniqueWorks.length > 0
        ? `${uniqueWorks.length} ${pluralize(uniqueWorks.length, "WORK")}`.toUpperCase()
        : null,
    majorWorks: extractCreatorMajorWorks(person),
    footerYears: yearsLabel ?? "1917 — PRESENT",
  };
}

/** Build Next.js generateImageMetadata descriptors for a creator route. */
export function buildCreatorImageMetadata(
  person: Pick<CreatorOgInput, "name"> | null | undefined
) {
  return buildOgImageMetadata(person?.name);
}
