import "server-only";
import { prisma } from "@/lib/prisma";
import { cached, CACHE_TTL_MS } from "@/lib/cache";
import { decadeOf } from "@/lib/utils";
import { getArchiveHistoryDate, getCalendarHistoryStory, SOURCED_ANIME_HISTORY, type AnimeHistoryStory } from "@/lib/anime-history";
import type { Prisma } from "@/generated/prisma/client";
import type {
  ArchiveStatsDto,
  EraDto,
  GenreDto,
  MuseumAnimeDto,
  MuseumPersonDto,
  MuseumStudioDto,
  SearchResultDto,
} from "@/lib/types";

export type AnimeSort = "year" | "year_desc" | "title" | "rating" | "newest";

export interface AnimeListParams {
  q?: string;
  year?: number;
  decade?: number;
  genre?: string;
  studio?: string;
  director?: string;
  creator?: string;
  format?: string;
  status?: string;
  era?: string;
  minEpisodes?: number;
  maxEpisodes?: number;
  isMovie?: boolean;
  sort?: AnimeSort;
  page?: number;
  perPage?: number;
}

export interface AnimeListItem {
  id: string;
  slug: string;
  title: string;
  japaneseTitle: string | null;
  year: number | null;
  format: string;
  status: string;
  episodeCount: number | null;
  averageRating: number;
  coverUrl: string | null;
  studio: { slug: string; name: string } | null;
  genres: { slug: string; name: string }[];
}

// ---------------------------------------------------------------------------
// Anime list
// ---------------------------------------------------------------------------

export async function getAnimeList(params: AnimeListParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(48, Math.max(1, params.perPage ?? 24));

  const where: Record<string, unknown> = {};
  const validYear = params.year !== undefined && !Number.isNaN(params.year) ? params.year : undefined;
  const validDecade = params.decade !== undefined && !Number.isNaN(params.decade) ? params.decade : undefined;
  if (validYear && validDecade) {
    where.AND = [
      { year: validYear },
      { year: { gte: validDecade, lt: validDecade + 10 } },
    ];
  } else if (validYear) {
    where.year = validYear;
  } else if (validDecade) {
    where.year = { gte: validDecade, lt: validDecade + 10 };
  }
  if (params.genre) where.genres = { some: { slug: params.genre } };
  if (params.studio) where.studio = { slug: params.studio };
  if (params.director) where.director = { slug: params.director };
  if (params.creator) where.creator = { slug: params.creator };
  if (params.format) where.format = params.format.toUpperCase();
  if (params.status) where.status = params.status.toUpperCase();
  if (params.era) where.era = { slug: params.era };
  if (params.isMovie !== undefined) {
    where.format = params.isMovie ? "MOVIE" : { not: "MOVIE" };
  }
  if (params.minEpisodes !== undefined && !Number.isNaN(params.minEpisodes)) {
    where.episodeCount = { ...(where.episodeCount as object), gte: params.minEpisodes };
  }
  if (params.maxEpisodes !== undefined && !Number.isNaN(params.maxEpisodes)) {
    where.episodeCount = { ...(where.episodeCount as object), lte: params.maxEpisodes };
  }

  const orderBy: Prisma.AnimeOrderByWithRelationInput[] = (() => {
    switch (params.sort) {
      case "year":
        return [{ year: "asc" }];
      case "year_desc":
        return [{ year: "desc" }];
      case "title":
        return [{ title: "asc" }];
      case "newest":
        return [{ createdAt: "desc" }];
      case "rating":
      default:
        return [{ averageRating: "desc" }, { ratingCount: "desc" }];
    }
  })();

  return cached(`anime:list:${JSON.stringify({ ...params, page, perPage })}`, CACHE_TTL_MS, async () => {
    if (params.q) Object.assign(where, await animeTitleFilter(params.q, where));
    const total = await prisma.anime.count({ where: where as never });
    const pages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(page, pages);
    const items = await prisma.anime.findMany({
      where: where as never,
      orderBy: [...orderBy, { slug: "asc" }],
      skip: (safePage - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        slug: true,
        title: true,
        japaneseTitle: true,
        year: true,
        format: true,
        status: true,
        episodeCount: true,
        averageRating: true,
        coverUrl: true,
        studio: { select: { slug: true, name: true } },
        genres: { select: { slug: true, name: true } },
      },
    });

    return { items, total, page: safePage, perPage, pages };
  });
}

// ---------------------------------------------------------------------------
// Anime detail
// ---------------------------------------------------------------------------

const relatedAnimeSelect = { slug: true, title: true, year: true, format: true, coverUrl: true } as const;

export async function getAnimeBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`anime:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.anime.findUnique({
      where: { slug },
      include: {
        era: true,
        studio: true,
        creator: true,
        director: true,
        genres: true,
        characters: { orderBy: { name: "asc" }, take: 8 },
        episodes: { orderBy: { number: "asc" } },
        staff: { include: { person: true }, orderBy: { role: "asc" } },
        relatedFrom: { include: { related: { select: relatedAnimeSelect } } },
        relatedTo: { include: { anime: { select: relatedAnimeSelect } } },
      },
    })
  );
}

type AnimeRecommendation = Prisma.AnimeGetPayload<{ select: typeof relatedAnimeSelect }> & {
  sharedGenres: string[];
  sharedStudio: string | null;
};

export async function getUserAnimeRating(userId: string, animeId: string) {
  return prisma.rating.findUnique({
    where: { userId_animeId: { userId, animeId } },
    select: { score: true },
  });
}

export async function getAnimeRecommendations(animeId: string) {
  return cached(`anime:recommendations:${animeId}`, CACHE_TTL_MS, () =>
    prisma.$queryRaw<AnimeRecommendation[]>`
      WITH shared_genres AS (
        SELECT candidate_genre."A" AS "animeId",
               ARRAY_AGG(genre.name ORDER BY genre.name) AS names,
               COUNT(*) AS matches
        FROM "_AnimeGenres" AS current_genre
        JOIN "_AnimeGenres" AS candidate_genre ON candidate_genre."B" = current_genre."B"
        JOIN "Genre" AS genre ON genre.id = current_genre."B"
        WHERE current_genre."A" = ${animeId}
        GROUP BY candidate_genre."A"
      )
      SELECT candidate.slug, candidate.title, candidate.year, candidate.format, candidate."coverUrl",
             COALESCE(shared_genres.names, ARRAY[]::TEXT[]) AS "sharedGenres",
             studio.name AS "sharedStudio"
      FROM "Anime" AS current
      JOIN "Anime" AS candidate ON candidate.id <> current.id
      LEFT JOIN shared_genres ON shared_genres."animeId" = candidate.id
      LEFT JOIN "Studio" AS studio ON studio.id = current."studioId" AND studio.id = candidate."studioId"
      WHERE current.id = ${animeId}
        AND (shared_genres.matches > 0 OR studio.id IS NOT NULL)
        AND NOT EXISTS (
          SELECT 1 FROM "AnimeRelation" AS relation
          WHERE (relation."animeId" = current.id AND relation."relatedId" = candidate.id)
             OR (relation."relatedId" = current.id AND relation."animeId" = candidate.id)
        )
      ORDER BY shared_genres.matches DESC NULLS LAST,
               (studio.id IS NOT NULL) DESC,
               ABS(candidate.year - current.year) ASC NULLS LAST,
               candidate.slug ASC
      LIMIT 6
    `
  );
}

export async function getAnimeSources(entityId: string) {
  if (!entityId || typeof entityId !== "string") return [];
  return cached(`anime:sources:${entityId}`, CACHE_TTL_MS, () =>
    prisma.source.findMany({
      where: { entityType: "anime", entityId },
      orderBy: { verificationDate: "desc" },
    })
  );
}

/** Fetch all anime slugs for lightweight random discovery and routing. */
export async function getAnimeSlugs(): Promise<string[]> {
  return cached("anime:slugs", CACHE_TTL_MS, async () => {
    const rows = await prisma.anime.findMany({
      select: { slug: true },
      orderBy: { slug: "asc" },
    });
    return rows.map((row) => row.slug);
  });
}

/** Fetch the most recently updated anime entries for syndication feeds. */
export async function getRecentUpdatedAnime(limit = 50) {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
  return cached(`anime:recentUpdated:${safeLimit}`, CACHE_TTL_MS, () =>
    prisma.anime.findMany({
      orderBy: [{ updatedAt: "desc" }, { slug: "asc" }],
      take: safeLimit,
      select: {
        slug: true,
        title: true,
        japaneseTitle: true,
        synopsis: true,
        year: true,
        format: true,
        updatedAt: true,
        studio: { select: { name: true } },
        era: { select: { name: true } },
        genres: { select: { name: true } },
      },
    })
  );
}

// ---------------------------------------------------------------------------
// Eras
// ---------------------------------------------------------------------------

const eraSelect = {
  id: true,
  slug: true,
  name: true,
  period: true,
  startYear: true,
  endYear: true,
  order: true,
  description: true,
  imageUrl: true,
} as const;

export async function getEras(): Promise<EraDto[]> {
  return cached("era:list", CACHE_TTL_MS, async () => {
    const eras = await prisma.era.findMany({ orderBy: { order: "asc" }, select: eraSelect });
    const counts = await prisma.anime.groupBy({ by: ["eraId"], _count: { _all: true } });
    const countMap = new Map(counts.map((c) => [c.eraId, c._count._all]));
    return eras.map((e) => ({ ...e, animeCount: countMap.get(e.id) ?? 0 }));
  });
}

export async function getEraBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`era:bySlug:${slug}`, CACHE_TTL_MS, async () => {
    const era = await prisma.era.findUnique({
      where: { slug },
      include: {
        anime: {
          orderBy: { year: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            japaneseTitle: true,
            year: true,
            format: true,
            episodeCount: true,
            averageRating: true,
            coverUrl: true,
            studio: { select: { slug: true, name: true } },
            genres: { select: { slug: true, name: true } },
          },
        },
      },
    });
    if (!era) return null;
    const events = await prisma.historicalEvent.findMany({
      where: { eraId: era.id },
      orderBy: [{ year: "asc" }, { month: "asc" }, { day: "asc" }],
    });
    return { ...era, events };
  });
}

export async function getTimelineData(): Promise<EraDto[]> {
  return cached("era:timeline", CACHE_TTL_MS, async () => {
    const eras = await getEras();
    const anime = await prisma.anime.findMany({
      where: { eraId: { not: null } },
      orderBy: { year: "asc" },
      select: {
        slug: true,
        title: true,
        japaneseTitle: true,
        year: true,
        format: true,
        coverUrl: true,
        eraId: true,
        studio: { select: { name: true } },
        director: { select: { name: true } },
        synopsis: true,
      },
    });
    const byEra = new Map<string, MuseumAnimeDto[]>();
    for (const a of anime) {
      if (!a.eraId) continue;
      const list = byEra.get(a.eraId) ?? [];
      list.push({
        slug: a.slug,
        title: a.title,
        japaneseTitle: a.japaneseTitle,
        year: a.year,
        format: a.format,
        coverUrl: a.coverUrl,
        studio: a.studio?.name ?? null,
        director: a.director?.name ?? null,
        synopsis: a.synopsis,
      });
      byEra.set(a.eraId, list);
    }
    return eras.map((e) => ({ ...e, anime: byEra.get(e.id) ?? [] }));
  });
}

export async function getMuseumData(): Promise<EraDto[]> {
  return getTimelineData();
}

// ---------------------------------------------------------------------------
// Studios
// ---------------------------------------------------------------------------

export async function getStudioArchive(): Promise<MuseumStudioDto[]> {
  return cached("studio:archive", CACHE_TTL_MS, async () => {
    const studios = await prisma.studio.findMany({
      orderBy: [{ foundedYear: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        japaneseName: true,
        foundedYear: true,
        history: true,
        status: true,
        _count: { select: { anime: true } },
        anime: {
          orderBy: { year: "asc" },
          take: 4,
          select: { slug: true, title: true, year: true },
        },
      },
    });
    return studios.map((s) => ({
      slug: s.slug,
      name: s.name,
      japaneseName: s.japaneseName,
      foundedYear: s.foundedYear,
      history: s.history,
      status: s.status,
      animeCount: s._count.anime,
      majorWorks: s.anime,
    }));
  });
}

export async function getStudios() {
  return cached("studio:list", CACHE_TTL_MS, () =>
    prisma.studio.findMany({
      orderBy: [{ foundedYear: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        japaneseName: true,
        foundedYear: true,
        status: true,
        logoUrl: true,
        _count: { select: { anime: true } },
      },
    })
  );
}

export async function getStudioBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`studio:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.studio.findUnique({
      where: { slug },
      include: {
        anime: {
          orderBy: { year: "asc" },
          select: {
            id: true,
            slug: true,
            title: true,
            japaneseTitle: true,
            year: true,
            format: true,
            averageRating: true,
            coverUrl: true,
          },
        },
        people: { include: { person: true } },
      },
    })
  );
}

// ---------------------------------------------------------------------------
// People / Creators
// ---------------------------------------------------------------------------

export async function getHallOfLegends(): Promise<MuseumPersonDto[]> {
  return cached("person:hall", CACHE_TTL_MS, async () => {
    const people = await prisma.person.findMany({
      where: { role: { contains: "Director", mode: "insensitive" } },
      orderBy: [{ bornYear: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        japaneseName: true,
        role: true,
        bornYear: true,
        diedYear: true,
        biography: true,
        majorWorks: true,
      },
    });
    const anime = await prisma.anime.findMany({
      where: { directorId: { in: people.map((p) => p.id) } },
      orderBy: { year: "asc" },
      select: { slug: true, title: true, year: true, directorId: true },
    });
    const byPerson = new Map<string, { slug: string; title: string; year: number | null }[]>();
    for (const a of anime) {
      if (!a.directorId) continue;
      const list = byPerson.get(a.directorId) ?? [];
      list.push({ slug: a.slug, title: a.title, year: a.year });
      byPerson.set(a.directorId, list);
    }
    return people.map((p) => ({
      slug: p.slug,
      name: p.name,
      japaneseName: p.japaneseName,
      role: p.role,
      bornYear: p.bornYear,
      diedYear: p.diedYear,
      biography: p.biography,
      majorWorks: p.majorWorks,
      works: byPerson.get(p.id) ?? [],
    }));
  });
}

export async function getCreators() {
  return cached("person:list", CACHE_TTL_MS, () =>
    prisma.person.findMany({
      orderBy: [{ bornYear: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        japaneseName: true,
        role: true,
        bornYear: true,
        diedYear: true,
        profileUrl: true,
        _count: { select: { directed: true, created: true } },
      },
    })
  );
}

export async function getPersonBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`person:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.person.findUnique({
      where: { slug },
      include: {
        directed: {
          orderBy: { year: "asc" },
          select: {
            slug: true,
            title: true,
            japaneseTitle: true,
            year: true,
            format: true,
            averageRating: true,
            coverUrl: true,
          },
        },
        created: {
          orderBy: { year: "asc" },
          select: {
            slug: true,
            title: true,
            japaneseTitle: true,
            year: true,
            format: true,
            averageRating: true,
            coverUrl: true,
          },
        },
        credits: { include: { anime: true }, take: 12 },
        studios: { include: { studio: true } },
      },
    })
  );
}

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------

export async function getCharacters(q?: string) {
  return cached(`character:list:${q ?? ""}`, CACHE_TTL_MS, () =>
    prisma.character.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { japaneseName: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        japaneseName: true,
        role: true,
        voiceActorName: true,
        imageUrl: true,
        anime: { select: { slug: true, title: true, year: true } },
      },
    })
  );
}

export async function getCharacterBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`character:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.character.findUnique({
      where: { slug },
      include: {
        anime: { select: { slug: true, title: true, year: true, coverUrl: true } },
      },
    })
  );
}

// ---------------------------------------------------------------------------
// Genres
// ---------------------------------------------------------------------------

export async function getGenres(): Promise<GenreDto[]> {
  return cached("genre:list", CACHE_TTL_MS, async () => {
    const genres = await prisma.genre.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        japaneseName: true,
        description: true,
        anime: { select: { id: true } },
      },
    });
    return genres.map((g) => ({ ...g, animeCount: g.anime.length }));
  });
}

export async function getGenreBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`genre:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.genre.findUnique({
      where: { slug },
      include: {
        anime: {
          orderBy: { year: "asc" },
          select: {
            slug: true,
            title: true,
            japaneseTitle: true,
            year: true,
            format: true,
            averageRating: true,
            coverUrl: true,
            studio: { select: { slug: true, name: true } },
          },
        },
      },
    })
  );
}

// ---------------------------------------------------------------------------
// Movies
// ---------------------------------------------------------------------------

export async function getMovies() {
  return cached("anime:movies", CACHE_TTL_MS, () =>
    prisma.anime.findMany({
      where: { format: "MOVIE" },
      orderBy: { year: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        japaneseTitle: true,
        year: true,
        averageRating: true,
        ratingCount: true,
        coverUrl: true,
        duration: true,
        studio: { select: { slug: true, name: true } },
        genres: { select: { slug: true, name: true } },
      },
    })
  );
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export async function getStats(): Promise<ArchiveStatsDto> {
  return cached("stats:all", CACHE_TTL_MS, async () => {
    const [anime, studios, creators, movies, events, genres, characters] = await Promise.all([
      prisma.anime.count(),
      prisma.studio.count(),
      prisma.person.count(),
      prisma.anime.count({ where: { format: "MOVIE" } }),
      prisma.historicalEvent.count(),
      prisma.genre.count(),
      prisma.character.count(),
    ]);
    return { anime, studios, creators, movies, events, genres, characters };
  });
}

// ---------------------------------------------------------------------------
// On this day
// ---------------------------------------------------------------------------

const historyEventSelect = {
  slug: true,
  title: true,
  kind: true,
  description: true,
  year: true,
  month: true,
  day: true,
  animeId: true,
  eraId: true,
} as const;

type HistoryEvent = Prisma.HistoricalEventGetPayload<{ select: typeof historyEventSelect }>;

function historyEventToStory(event: HistoryEvent): AnimeHistoryStory | null {
  const { year, month, day } = event;
  if (year === null || month === null || day === null) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return null;
  return {
    id: event.slug,
    date: date.toISOString().slice(0, 10),
    title: event.title,
    kind: event.kind,
    description: event.description,
    eraId: event.eraId,
  };
}

export async function getOnThisDay(now = new Date()) {
  const today = getArchiveHistoryDate(now);
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth() + 1;
  const day = today.getUTCDate();
  const date = today.toISOString().slice(0, 10);
  const limit = 12;

  const anniversaries = SOURCED_ANIME_HISTORY.filter(
    (story) => story.date < `${year}-01-01` && story.date.slice(5) === date.slice(5)
  );
  const [events, releases] = await Promise.all([
    cached(`event:anniversaries:${date}`, CACHE_TTL_MS, () =>
      prisma.historicalEvent.findMany({
        where: { month, day, year: { lt: year } },
        orderBy: [{ year: "asc" }, { slug: "asc" }],
        select: historyEventSelect,
        take: limit,
      })
    ),
    cached(`anime:release-anniversaries:${date}`, CACHE_TTL_MS, () =>
      prisma.$queryRaw<Array<{
        id: string;
        slug: string;
        title: string;
        releaseDate: Date;
        description: string | null;
      }>>`
        SELECT id, slug, title, "releaseDate",
               COALESCE(NULLIF(BTRIM("historicalSignificance"), ''),
                        NULLIF(BTRIM("culturalImpact"), ''),
                        NULLIF(BTRIM(synopsis), '')) AS description
        FROM "Anime"
        WHERE "releaseDate" < ${new Date(Date.UTC(year, 0, 1))}
          AND EXTRACT(MONTH FROM "releaseDate") = ${month}
          AND EXTRACT(DAY FROM "releaseDate") = ${day}
          AND status <> 'UPCOMING'
        ORDER BY "releaseDate", slug
        LIMIT ${limit}
      `
    ),
  ]);

  const stories = new Map(anniversaries.map((story) => [story.id, story]));
  const recordedReleases = new Set<string>();
  for (const event of events) {
    const story = historyEventToStory(event);
    if (!story) continue;
    if (!stories.has(story.id)) stories.set(story.id, story);
    if (event.animeId && (event.kind === "RELEASE" || event.kind === "PREMIERE")) {
      recordedReleases.add(event.animeId);
    }
  }
  for (const release of releases) {
    const href = `/anime/${release.slug}`;
    if (recordedReleases.has(release.id) || anniversaries.some((story) => story.kind === "PREMIERE" && story.href === href)) continue;
    stories.set(`release:${release.slug}`, {
      id: `release:${release.slug}`,
      date: release.releaseDate.toISOString().slice(0, 10),
      title: release.title,
      kind: "RELEASE",
      description: release.description,
      href,
    });
  }
  if (stories.size === 0) {
    const calendarStory = getCalendarHistoryStory(date);
    if (calendarStory) stories.set(calendarStory.id, calendarStory);
  }

  return {
    today,
    stories: [...stories.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit),
  };
}

export async function getRecentEvents(limit = 12) {
  return cached(`event:recent:${limit}`, CACHE_TTL_MS, () =>
    prisma.historicalEvent.findMany({
      orderBy: [{ year: "desc" }, { month: "desc" }, { day: "desc" }],
      take: limit,
    })
  );
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

async function animeTitleFilter(
  term: string,
  scope: Prisma.AnimeWhereInput = {}
): Promise<Prisma.AnimeWhereInput> {
  const exact: Prisma.AnimeWhereInput = {
    OR: [
      { title: { equals: term, mode: "insensitive" } },
      { japaneseTitle: { equals: term, mode: "insensitive" } },
    ],
  };
  const exactMatch = await prisma.anime.findFirst({
    where: { AND: [scope, exact] },
    select: { id: true },
  });
  if (exactMatch) return exact;

  // Prisma's string-list filter only supports whole, case-sensitive elements.
  const aliases = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Anime"
    WHERE EXISTS (
      SELECT 1 FROM unnest("alternativeTitles") AS alias(title)
      WHERE strpos(lower(alias.title), lower(${term}::text)) > 0
    )
  `;
  const literal = term.replace(/[\\%_]/g, "\\$&");
  return { OR: [
    { title: { contains: literal, mode: "insensitive" } },
    { japaneseTitle: { contains: literal, mode: "insensitive" } },
    { id: { in: aliases.map((row) => row.id) } },
  ] };
}

export async function searchAll(q: string, limit = 8): Promise<SearchResultDto[]> {
  const term = q.trim().slice(0, 100);
  if (!term) return [];
  const safeLimit = Math.min(50, Math.max(1, limit));
  const results: SearchResultDto[] = [];

  const [anime, characters, studios, people, events] = await Promise.all([
    animeTitleFilter(term).then((where) => prisma.anime.findMany({
      where,
      take: safeLimit,
      select: { slug: true, title: true, japaneseTitle: true, year: true, format: true, coverUrl: true },
    })),
    prisma.character.findMany({
      where: {
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { japaneseName: { contains: term, mode: "insensitive" } },
        ],
      },
      take: 4,
      select: {
        slug: true,
        name: true,
        japaneseName: true,
        anime: { select: { title: true } },
      },
    }),
    prisma.studio.findMany({
      where: {
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { japaneseName: { contains: term, mode: "insensitive" } },
        ],
      },
      take: 4,
      select: { slug: true, name: true, foundedYear: true, japaneseName: true },
    }),
    prisma.person.findMany({
      where: {
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { japaneseName: { contains: term, mode: "insensitive" } },
        ],
      },
      take: 4,
      select: { slug: true, name: true, role: true, bornYear: true, japaneseName: true },
    }),
    prisma.historicalEvent.findMany({
      where: { title: { contains: term, mode: "insensitive" } },
      take: 4,
      select: { slug: true, title: true, year: true },
    }),
  ]);

  results.push(
    ...anime.map((a) => {
      const formatLabel =
        a.format === "MOVIE"
          ? "Film"
          : a.format === "TV"
          ? "TV Series"
          : a.format === "OVA"
          ? "OVA"
          : a.format === "ONA"
          ? "ONA"
          : a.format || "Anime";
      return {
        type: "anime" as const,
        slug: a.slug,
        title: a.title,
        subtitle: [a.year ? String(a.year) : null, formatLabel, a.japaneseTitle]
          .filter(Boolean)
          .join(" · ") || null,
        year: a.year,
        format: a.format,
        coverUrl: a.coverUrl,
      };
    })
  );
  results.push(
    ...characters.map((c) => ({
      type: "character" as const,
      slug: c.slug,
      title: c.name,
      subtitle: [c.anime?.title ? `from ${c.anime.title}` : null, c.japaneseName]
        .filter(Boolean)
        .join(" · ") || null,
    }))
  );
  results.push(
    ...studios.map((s) => ({
      type: "studio" as const,
      slug: s.slug,
      title: s.name,
      subtitle: [s.foundedYear ? `Founded ${s.foundedYear}` : null, s.japaneseName]
        .filter(Boolean)
        .join(" · ") || null,
    }))
  );
  results.push(
    ...people.map((p) => ({
      type: "creator" as const,
      slug: p.slug,
      title: p.name,
      subtitle: [p.role, p.bornYear ? `b. ${p.bornYear}` : null, p.japaneseName]
        .filter(Boolean)
        .join(" · ") || null,
    }))
  );
  results.push(
    ...events.map((e) => ({
      type: "event" as const,
      slug: e.slug,
      title: e.title,
      subtitle: [e.year ? String(e.year) : null, "Historical Event"].filter(Boolean).join(" · ") || null,
      year: e.year,
    }))
  );

  return results.slice(0, safeLimit * 2);
}

// ---------------------------------------------------------------------------
// Homepage
// ---------------------------------------------------------------------------

export async function getHomepageData() {
  return cached("home:data", CACHE_TTL_MS, async () => {
    const [stats, latest, landmark] = await Promise.all([
      getStats(),
      prisma.anime.findMany({
        orderBy: [
          { createdAt: "desc" },
          { releaseDate: { sort: "desc", nulls: "last" } },
          { slug: "asc" },
        ],
        take: 12,
        select: {
          slug: true,
          title: true,
          japaneseTitle: true,
          year: true,
          format: true,
          averageRating: true,
          coverUrl: true,
          studio: { select: { slug: true, name: true } },
          genres: { select: { slug: true, name: true } },
        },
      }),
      prisma.anime.findMany({
        where: { era: { order: 3 } },
        orderBy: { year: "asc" },
        take: 6,
        select: {
          slug: true,
          title: true,
          japaneseTitle: true,
          year: true,
          format: true,
          averageRating: true,
          coverUrl: true,
          studio: { select: { slug: true, name: true } },
          genres: { select: { slug: true, name: true } },
        },
      }),
    ]);
    return { stats, latest, landmark };
  });
}

export { decadeOf };

// ---------------------------------------------------------------------------
// Quizzes
// ---------------------------------------------------------------------------

export interface QuizQuestionDto {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string | null;
}

export interface QuizBadgeDto {
  slug: string;
  name: string;
  icon: string | null;
}

export async function getQuizzes() {
  return cached("quiz:list", CACHE_TTL_MS, async () => {
    const quizzes = await prisma.quiz.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        questions: true,
        badge: { select: { slug: true, name: true, icon: true } },
      },
    });
    return quizzes.map(({ questions, ...rest }) => ({
      ...rest,
      questionCount: Array.isArray(questions) ? questions.length : 0,
    }));
  });
}

export async function getQuizBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`quiz:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.quiz.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        questions: true,
        isPublished: true,
        badge: { select: { slug: true, name: true, icon: true } },
      },
    })
  );
}

export interface QuizLeaderboardEntryDto {
  username: string;
  name: string | null;
  score: number;
  maxScore: number;
  passed: boolean;
  createdAt: Date;
}

export async function getQuizLeaderboard(
  quizSlug?: string,
  limit = 10
): Promise<QuizLeaderboardEntryDto[]> {
  const safeLimit = Math.min(50, Math.max(1, limit));
  const cacheKey = `quiz:leaderboard:${quizSlug ?? "all"}:${safeLimit}`;
  return cached(cacheKey, CACHE_TTL_MS, async () => {
    const attempts = await prisma.quizAttempt.findMany({
      where: quizSlug ? { quiz: { slug: quizSlug } } : undefined,
      orderBy: [{ score: "desc" }, { createdAt: "asc" }],
      take: safeLimit,
      select: {
        score: true,
        maxScore: true,
        passed: true,
        createdAt: true,
        user: { select: { username: true, name: true } },
      },
    });
    return attempts.map((a) => ({
      username: a.user.username,
      name: a.user.name,
      score: a.score,
      maxScore: a.maxScore,
      passed: a.passed,
      createdAt: a.createdAt,
    }));
  });
}

// ---------------------------------------------------------------------------
// Guided tours
// ---------------------------------------------------------------------------

export async function getTours() {
  return cached("tour:list", CACHE_TTL_MS, async () => {
    const tours = await prisma.tour.findMany({
      where: { published: true },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        steps: { select: { id: true } },
      },
    });
    return tours.map(({ steps, ...rest }) => ({ ...rest, stepCount: steps.length }));
  });
}

export async function getTourBySlug(slug: string) {
  if (!slug || typeof slug !== "string") return null;
  return cached(`tour:bySlug:${slug}`, CACHE_TTL_MS, () =>
    prisma.tour.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        published: true,
        steps: { orderBy: { order: "asc" } },
      },
    })
  );
}

export async function getArchiveStats(): Promise<ArchiveStatsDto> {
  return getStats();
}

// ---------------------------------------------------------------------------
// Curated rankings
// ---------------------------------------------------------------------------

export interface RankingItemDto {
  rank: number;
  note: string | null;
  anime: {
    slug: string;
    title: string;
    japaneseTitle: string | null;
    year: number | null;
    format: string;
    averageRating: number;
    coverUrl: string | null;
    studio: { slug: string; name: string } | null;
  };
}

export interface RankingDto {
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  methodology: string | null;
  itemCount: number;
  items: RankingItemDto[];
}

export async function getRankings(): Promise<RankingDto[]> {
  return cached("ranking:list", CACHE_TTL_MS, async () => {
    const rankings = await prisma.ranking.findMany({
      orderBy: { order: "asc" },
      include: {
        items: {
          orderBy: { rank: "asc" },
          include: {
            anime: {
              select: {
                slug: true,
                title: true,
                japaneseTitle: true,
                year: true,
                format: true,
                averageRating: true,
                coverUrl: true,
                studio: { select: { slug: true, name: true } },
              },
            },
          },
        },
      },
    });
    return rankings.map(({ items, ...rest }) => {
      const validItems = items.filter((item) => item.anime != null);
      return {
        ...rest,
        itemCount: validItems.length,
        items: validItems.map((item) => ({
          rank: item.rank,
          note: item.note,
          anime: item.anime,
        })),
      };
    });
  });
}

export async function getRankingBySlug(slug: string): Promise<RankingDto | null> {
  if (!slug || typeof slug !== "string") return null;
  return cached(`ranking:bySlug:${slug}`, CACHE_TTL_MS, async () => {
    const ranking = await prisma.ranking.findUnique({
      where: { slug },
      include: {
        items: {
          orderBy: { rank: "asc" },
          include: {
            anime: {
              select: {
                slug: true,
                title: true,
                japaneseTitle: true,
                year: true,
                format: true,
                averageRating: true,
                coverUrl: true,
                studio: { select: { slug: true, name: true } },
              },
            },
          },
        },
      },
    });
    if (!ranking) return null;
    const { items, ...rest } = ranking;
    const validItems = items.filter((item) => item.anime != null);
    return {
      ...rest,
      itemCount: validItems.length,
      items: validItems.map((item) => ({ rank: item.rank, note: item.note, anime: item.anime })),
    };
  });
}
// Personal watchlist reads stay request-scoped so accounts never share cached data.
export async function getWatchlistRecap(userId: string) {
  const items = await prisma.watchlistItem.findMany({
    where: { userId, status: "COMPLETED" },
    select: {
      anime: {
        select: {
          year: true,
          studio: { select: { name: true } },
          genres: { select: { name: true } },
        },
      },
    },
  });
  function mostFrequent(values: string[]) {
    const counts = new Map<string, number>();
    for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
    const entries = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    return entries[0] ? { name: entries[0][0], count: entries[0][1] } : null;
  }
  return {
    completed: items.length,
    decade: mostFrequent(items.flatMap(({ anime }) => anime.year == null ? [] : [`${Math.floor(anime.year / 10) * 10}s`])),
    studio: mostFrequent(items.flatMap(({ anime }) => anime.studio ? [anime.studio.name] : [])),
    genre: mostFrequent(items.flatMap(({ anime }) => anime.genres.map((genre) => genre.name))),
  };
}
