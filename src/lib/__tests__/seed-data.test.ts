import { describe, expect, it } from "vitest";
import { eras, genres } from "../../../prisma/seed-data/eras-genres";
import { studios } from "../../../prisma/seed-data/studios";
import { people } from "../../../prisma/seed-data/people";
import { animeEarly } from "../../../prisma/seed-data/anime-early";
import { animeModern } from "../../../prisma/seed-data/anime-modern";
import { animeCuratedTierS } from "../../../prisma/seed-data/anime-curated-tier-s";
import { animeCuratedPopular } from "../../../prisma/seed-data/anime-curated-popular";
import { animeCuratedCinema } from "../../../prisma/seed-data/anime-curated-cinema";
import { animeCuratedModern } from "../../../prisma/seed-data/anime-curated-modern";
import { animeUserList } from "../../../prisma/seed-data/anime-user-list";
import { events } from "../../../prisma/seed-data/events";
import { ADDITIONAL_RELATIONS } from "../../../prisma/seed-data/anime-enrichments";
import {
  isekaiAnime,
  isekaiPeople,
  isekaiStudios,
} from "../../../prisma/seed-data/anime-isekai-consolidated";

const animeGroups = {
  animeEarly,
  animeModern,
  animeCuratedTierS,
  animeCuratedPopular,
  animeCuratedCinema,
  animeCuratedModern,
  animeUserList,
  isekaiAnime,
};

const curatedAnime = [
  ...animeEarly,
  ...animeModern,
  ...animeCuratedTierS,
  ...animeCuratedPopular,
  ...animeCuratedCinema,
  ...animeCuratedModern,
  ...isekaiAnime,
];

// Matches prisma/seed.ts deduplication order where curated entries take precedence over animeUserList.
const seenAnimeSlugs = new Set<string>();
const allAnime = [
  ...curatedAnime,
  ...animeUserList,
].filter((anime) => {
  if (seenAnimeSlugs.has(anime.slug)) return false;
  seenAnimeSlugs.add(anime.slug);
  return true;
});

const allStudios = [...studios, ...isekaiStudios];
const allPeople = [...people, ...isekaiPeople];

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const value of values) {
    if (seen.has(value)) {
      duplicates.push(value);
    }
    seen.add(value);
  }
  return duplicates;
}

describe("seed-data integrity", () => {
  it("has unique slugs within each anime dataset and across curated datasets", () => {
    for (const [groupName, items] of Object.entries(animeGroups)) {
      expect(findDuplicates(items.map((a) => a.slug)), `${groupName} duplicate slugs`).toEqual([]);
    }
    expect(findDuplicates(curatedAnime.map((a) => a.slug))).toEqual([]);
    expect(findDuplicates(allAnime.map((a) => a.slug))).toEqual([]);
  });

  it("has unique studio, person, era, and genre slugs", () => {
    expect(findDuplicates(allStudios.map((s) => s.slug))).toEqual([]);
    expect(findDuplicates(allPeople.map((p) => p.slug))).toEqual([]);
    expect(findDuplicates(eras.map((e) => e.slug))).toEqual([]);
    expect(findDuplicates(genres.map((g) => g.slug))).toEqual([]);
  });

  it("has unique anime titles across the seeded catalog", () => {
    expect(findDuplicates(curatedAnime.map((a) => a.title.trim().toLowerCase()))).toEqual([]);
    expect(findDuplicates(allAnime.map((a) => a.title.trim().toLowerCase()))).toEqual([]);
  });

  it("uses valid eraSlug references on all anime and historical events", () => {
    const validEraSlugs = new Set(eras.map((e) => e.slug));

    const invalidAnimeEras = allAnime
      .filter((a) => !a.eraSlug || !validEraSlugs.has(a.eraSlug))
      .map((a) => `${a.slug}:${String(a.eraSlug)}`);
    expect(invalidAnimeEras).toEqual([]);

    const invalidEventEras = events
      .filter((e) => e.eraSlug && !validEraSlugs.has(e.eraSlug))
      .map((e) => `${e.slug}:${String(e.eraSlug)}`);
    expect(invalidEventEras).toEqual([]);
  });

  it("has no duplicate or self-referential related anime links", () => {
    const validAnimeSlugs = new Set(allAnime.map((a) => a.slug));
    const linkKeys: string[] = [];
    const selfLinks: string[] = [];
    const missingDirectTargets: string[] = [];

    for (const anime of allAnime) {
      for (const rel of anime.related) {
        if (rel.slug === anime.slug) {
          selfLinks.push(`${anime.slug}->${rel.slug}`);
        }
        if (!validAnimeSlugs.has(rel.slug)) {
          missingDirectTargets.push(`${anime.slug}->${rel.slug}`);
        }
        linkKeys.push(`${anime.slug}->${rel.slug}`);
      }
    }

    for (const rel of ADDITIONAL_RELATIONS) {
      if (rel.relatedSlug === rel.animeSlug) {
        selfLinks.push(`${rel.animeSlug}->${rel.relatedSlug}`);
      }
      linkKeys.push(`${rel.animeSlug}->${rel.relatedSlug}`);
    }

    expect(selfLinks).toEqual([]);
    expect(missingDirectTargets).toEqual([]);
    expect(findDuplicates(linkKeys)).toEqual([]);
  });
});
