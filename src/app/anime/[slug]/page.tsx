import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight, Bookmark, Play, Plus, Star } from "lucide-react";
import { AnimeCard } from "@/components/ui/anime-card";
import { HistoryTimeline } from "@/components/anime/history-timeline";
import { DetailTabs } from "@/components/anime/detail-tabs";
import { RatingForm } from "@/components/anime/rating-form";
import { WatchOptions } from "@/components/anime/watch-options";
import { getSessionUser } from "@/lib/auth";
import { canonicalAlternates } from "@/lib/canonical";
import { buildAnimeBreadcrumbJsonLd, buildAnimeWorkJsonLd, serializeJsonLd } from "@/lib/anime-jsonld";
import { getAnimeViewing } from "@/lib/anime-viewing";
import { imdbSnapshotDate } from "@/lib/anime-imdb";
import { getAnimeBySlug, getAnimeRecommendations, getAnimeSources, getUserAnimeRating } from "@/lib/data";
import { FORMAT_LABELS, STATUS_LABELS } from "@/lib/format";
import { formatDate, isValidUrl, truncate } from "@/lib/utils";
import type { HistoryTimelineStep } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const anime = await getAnimeBySlug(slug);
  if (!anime) return { title: "Anime Not Found" };
  const description = truncate(anime.synopsis ?? `Archive record for ${anime.title}.`, 160);
  return {
    title: `${anime.title} — Anime Archive`,
    description,
    alternates: canonicalAlternates(`/anime/${anime.slug}`),
  };
}

export default async function AnimeDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [anime, user] = await Promise.all([getAnimeBySlug(slug), getSessionUser()]);
  if (!anime) notFound();

  const [sources, userRating] = await Promise.all([
    getAnimeSources(anime.id),
    user ? getUserAnimeRating(user.id, anime.id) : null,
  ]);
  const references = sources.filter(
    (source) => source.verificationStatus === "VERIFIED" && isValidUrl(source.sourceUrl)
  );
  const timeline = Array.isArray(anime.historyTimeline)
    ? (anime.historyTimeline as unknown as HistoryTimelineStep[])
    : null;

  const related = [...anime.relatedFrom.map((r) => r.related), ...anime.relatedTo.map((r) => r.anime)];
  const relatedSeen = new Set<string>();
  const relatedList = related.filter((r) => {
    if (r.slug === anime.slug || relatedSeen.has(r.slug)) return false;
    relatedSeen.add(r.slug);
    return true;
  });

  const isAkira = anime.slug === "akira";
  const heroImage = isAkira ? "/images/akira-hero.jpg" : anime.coverUrl ?? anime.backdropUrl ?? "/images/museum-hero.jpg";

  // Formatted metadata
  const durationText = anime.duration ? `${anime.duration}m` : anime.episodeCount ? `${anime.episodeCount} eps` : "";
  const formatText = FORMAT_LABELS[anime.format] ?? anime.format;
  const metaLine = [anime.year, formatText, durationText].filter(Boolean).join(" • ");
  const viewing = getAnimeViewing(anime.slug, anime.title);
  const ratingLogin = `/login?next=${encodeURIComponent(`/anime/${anime.slug}#section-reception`)}`;
  const breadcrumbLd = buildAnimeBreadcrumbJsonLd(anime);
  const workLd = buildAnimeWorkJsonLd(anime, heroImage);

  return (
    <div className="min-h-screen bg-[#050607] pb-24 text-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(workLd) }}
      />
      {/* 1. Breadcrumbs */}
      <div className="mx-auto max-w-[1720px] w-full px-4 pt-6 sm:px-8 lg:px-12">
        <nav className="flex items-center gap-2 text-xs text-[#9A9A9A]" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-paper transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#666A70]" />
          <Link href="/anime" className="hover:text-paper transition-colors">
            Anime
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#666A70]" />
          <span className="text-paper font-medium">{anime.title}</span>
        </nav>
      </div>

      {/* 2. Cinematic Hero Section */}
      <div className="mx-auto max-w-[1720px] w-full px-4 pt-8 pb-10 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10 items-center">
          {/* Left: Full Uncut Cinematic Poster Artwork */}
          <div className="relative lg:col-span-5 xl:col-span-4 flex justify-center items-center">
            <div className="relative w-full max-w-[380px] aspect-[2/3] sm:aspect-[3/4] rounded-2xl overflow-hidden border border-[#25282C] bg-[#111316] shadow-[0_0_40px_rgba(0,0,0,0.85)] group">
              {/* Blurred Ambient Background Glow */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt=""
                aria-hidden
                className="absolute inset-0 h-full w-full object-cover blur-2xl opacity-40 scale-110 pointer-events-none select-none"
              />
              {/* Full Sharp Poster (100% visible, object-contain) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt={`${anime.title} poster artwork`}
                className="relative z-10 h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />
            </div>
          </div>

          {/* Right: Anime Details & Actions */}
          <div className="flex flex-col lg:col-span-7 xl:col-span-8 justify-center">
            {/* Main Title */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-paper">
              {anime.title}
            </h1>

            {/* Japanese Subtitle */}
            {anime.japaneseTitle ? (
              <p className="mt-1.5 font-jp text-lg sm:text-xl font-bold text-crimson-500 tracking-wider">
                {anime.japaneseTitle}
              </p>
            ) : null}

            {/* Metadata Line */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#9A9A9A] font-medium">
              <span>{metaLine}</span>
              <a href="#section-reception" className="inline-flex items-center gap-1.5 text-amber-300 hover:underline">
                <Star size={14} className="fill-current" aria-hidden="true" />
                {viewing.imdb?.score === undefined
                  ? "IMDb · Rating unavailable"
                  : `IMDb · ${viewing.imdb.score.toFixed(1)} / 10${viewing.imdb.seriesOverall ? " (series)" : ""}`}
              </a>
            </div>

            {/* Studio Link */}
            {anime.studio ? (
              <div className="mt-2">
                <Link
                  href={`/studio/${anime.studio.slug}`}
                  className="font-display text-sm font-semibold uppercase tracking-wider text-crimson-400 hover:text-crimson-300 transition-colors"
                >
                  {anime.studio.name}
                </Link>
              </div>
            ) : null}

            {/* Genre Tags */}
            {anime.genres && anime.genres.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {anime.genres.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/anime?genre=${g.slug}`}
                    className="rounded-full border border-[#25282C] bg-[#111316] px-4 py-1 text-xs font-medium text-[#F2F2F2] transition-colors hover:border-crimson-500/60 hover:bg-[#181B1F]"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            ) : null}

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-crimson-500 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_0_16px_rgba(227,38,46,0.4)] transition-all hover:bg-crimson-400 hover:scale-[1.02] cursor-pointer"
              >
                <Bookmark className="h-4 w-4" />
                <span>ADD TO WATCHLIST</span>
              </button>

              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-[#25282C] bg-[#111316] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-paper transition-all hover:border-line-2 hover:bg-[#181B1F] hover:scale-[1.02] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-muted" />
                <span>ADD TO COLLECTION</span>
              </button>
              {anime.trailerUrl && isValidUrl(anime.trailerUrl) && (
                <a
                  href={anime.trailerUrl}
                  className="inline-flex items-center gap-2 rounded-lg border border-line px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-paper transition-colors hover:border-crimson-500/60"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Watch trailer
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Tab Navigation Bar */}
      <DetailTabs />

      {/* 4. Information Section Panels */}
      <div className="mx-auto max-w-[1720px] w-full px-4 py-10 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Synopsis + Details + History */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            {/* SYNOPSIS PANEL */}
            <section id="section-overview" className="rounded-xl border border-[#25282C] bg-[#111316] p-6">
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-3">
                SYNOPSIS
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#D8D8D8] font-normal">
                {anime.synopsis || "No synopsis available for this historical record."}
              </p>
              {anime.productionHistory && (
                <>
                  <h3 className="mt-6 mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-muted">
                    Production
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[#D8D8D8]">
                    {anime.productionHistory}
                  </p>
                </>
              )}
            </section>

            {/* HISTORICAL TIMELINE PANEL */}
            {timeline && timeline.length > 0 ? (
              <section id="section-history" className="rounded-xl border border-[#25282C] bg-[#111316] p-6">
                <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-4">
                  HISTORICAL CHRONOLOGY
                </h2>
                <HistoryTimeline steps={timeline} />
              </section>
            ) : null}

            {/* CULTURAL IMPACT & LEGACY */}
            {(anime.culturalImpact || anime.legacy || anime.historicalSignificance) && (
              <section id="section-legacy" className="rounded-xl border border-[#25282C] bg-[#111316] p-6">
                <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-3">
                  HISTORICAL SIGNIFICANCE & LEGACY
                </h2>
                <div className="space-y-4 text-sm leading-relaxed text-[#D8D8D8]">
                  {anime.historicalSignificance && <p>{anime.historicalSignificance}</p>}
                  {anime.culturalImpact && <p>{anime.culturalImpact}</p>}
                  {anime.legacy && <p>{anime.legacy}</p>}
                </div>
              </section>
            )}

            {/* CHARACTERS PANEL */}
            {anime.characters && anime.characters.length > 0 && (
              <section id="section-characters" className="rounded-xl border border-[#25282C] bg-[#111316] p-6">
                <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-4">
                  KEY CHARACTERS
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {anime.characters.map((char) => (
                    <div
                      key={char.slug}
                      className="rounded-lg border border-[#25282C] bg-[#181B1F] p-3 flex flex-col justify-between"
                    >
                      <div>
                        <h4 className="font-display text-xs font-bold text-paper line-clamp-1">{char.name}</h4>
                        {char.japaneseName && (
                          <p className="font-jp text-[10px] text-muted">{char.japaneseName}</p>
                        )}
                      </div>
                      {char.voiceActorName ? (
                        <span className="mt-2 text-xs text-muted">Voiced by {char.voiceActorName}</span>
                      ) : (
                        <span className="mt-2 text-[10px] uppercase tracking-wider text-crimson-400 font-semibold">
                          {char.role ?? "Main"}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* STAFF PANEL */}
            {anime.staff && anime.staff.length > 0 && (
              <section id="section-staff" className="rounded-xl border border-[#25282C] bg-[#111316] p-6">
                <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-4">
                  PRODUCTION STAFF
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {anime.staff.map((credit) => (
                    <div
                      key={credit.id}
                      className="flex items-center justify-between rounded-lg border border-[#25282C] bg-[#181B1F] px-4 py-2.5"
                    >
                      <Link
                        href={`/creator/${credit.person.slug}`}
                        className="text-xs font-semibold text-paper hover:text-crimson-400 transition-colors"
                      >
                        {credit.person.name}
                      </Link>
                      <span className="text-[10px] uppercase tracking-wider text-[#666A70]">
                        {credit.role}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Information + Ratings + Popularity */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <WatchOptions links={viewing.watch} availabilityUrl={viewing.availabilityUrl} />

            {/* RATINGS METRICS PANEL */}
            <section id="section-reception" className="rounded-xl border border-[#25282C] bg-[#111316] p-6">
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-4">
                RATINGS
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-medium text-muted">Archive rating</p>
                  {anime.ratingCount > 0 ? (
                    <>
                      <p className="mt-1 font-display text-lg font-semibold text-paper">{anime.averageRating.toFixed(1)} / 10</p>
                      <p className="text-xs text-muted">{anime.ratingCount.toLocaleString("en-IN")} {anime.ratingCount === 1 ? "vote" : "votes"}</p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-muted">No ratings yet</p>
                  )}
                </div>
                <div className="border-l border-line pl-3">
                  <p className="text-xs font-medium text-muted">IMDb rating</p>
                  {viewing.imdb?.score !== undefined && (
                    <>
                      <a href={viewing.imdbUrl} className="mt-1 inline-flex items-center gap-1.5 font-display text-lg font-semibold text-paper hover:text-amber-300">
                        <Star size={16} className="fill-amber-300 text-amber-300" aria-hidden="true" />
                        {viewing.imdb.score.toFixed(1)} / 10
                      </a>
                      <p className="text-xs text-muted">
                        {viewing.imdb.seriesOverall && "Series overall · "}
                        {viewing.imdb.votes && `${viewing.imdb.votes.toLocaleString("en-IN")} votes · `}
                        Snapshot {imdbSnapshotDate}
                      </p>
                    </>
                  )}
                  {viewing.imdb?.score === undefined && (
                    <>
                      <p className="mt-1 text-sm text-muted">{viewing.imdb ? "No published score yet" : "Rating unavailable"}</p>
                      <a href={viewing.imdbUrl} className="mt-1 inline-flex items-center gap-1 text-sm text-holo-400 hover:underline">
                        {viewing.imdb ? "View on IMDb" : "Search IMDb"}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </>
                  )}
                </div>
              </div>
              {user ? (
                <RatingForm key={anime.id} animeId={anime.id} initialScore={userRating?.score ?? null} loginHref={ratingLogin} />
              ) : (
                <Link href={ratingLogin} className="mt-4 flex min-h-11 items-center border-t border-line pt-3 text-sm font-semibold text-holo-400 hover:underline">
                  Sign in to rate
                </Link>
              )}
            </section>

            {references.length > 0 && (
              <section className="rounded-xl border border-line bg-charcoal p-6">
                <h2 className="font-display text-lg text-paper">Verified references</h2>
                <ul className="mt-3 space-y-3 text-sm">
                  {references.map((source) => (
                    <li key={source.id}>
                      <p>{source.sourceTitle}</p>
                      <a className="text-crimson-300 underline" href={source.sourceUrl}>{source.sourceName}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* INFORMATION PANEL */}
            <section id="section-details" className="rounded-xl border border-[#25282C] bg-[#111316] p-6 text-xs">
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#666A70] mb-4">
                INFORMATION
              </h2>
              <dl className="divide-y divide-[#25282C]/70">
                {anime.japaneseTitle && (
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#666A70]">Japanese Title</dt>
                    <dd className="font-jp text-right font-medium text-paper">{anime.japaneseTitle}</dd>
                  </div>
                )}
                {anime.alternativeTitles.length > 0 && (<div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#666A70]">Also Known As</dt>
                  <dd className="text-right text-paper">{anime.alternativeTitles.join(" · ")}</dd>
                </div>)}
                {anime.releaseDate && (
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#666A70]">Release Date</dt>
                    <dd className="text-right text-paper">{formatDate(anime.releaseDate)}</dd>
                  </div>
                )}
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-[#666A70]">Status</dt>
                  <dd className="text-right text-paper">{STATUS_LABELS[anime.status] ?? "Finished"}</dd>
                </div>
                {anime.sourceMaterial && (
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#666A70]">Source</dt>
                    <dd className="text-right text-paper">{anime.sourceMaterial}</dd>
                  </div>
                )}
                {anime.genres && (
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#666A70]">Genres</dt>
                    <dd className="text-right text-paper truncate max-w-[200px]">
                      {anime.genres.map((g) => g.name).join(", ")}
                    </dd>
                  </div>
                )}
                {anime.duration && (
                  <div className="py-2.5 flex items-center justify-between">
                    <dt className="text-[#666A70]">Duration</dt>
                    <dd className="text-right text-paper">{anime.duration} min</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>
        </div>

        {/* 5. Related Works Grid */}
        {relatedList.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-paper mb-6">
              RELATED ARCHIVAL WORKS
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:gap-4">
              {relatedList.map((r) => (
                <AnimeCard key={r.slug} data={r} />
              ))}
            </div>
          </section>
        )}
        <Suspense fallback={null}>
          <AnimeRecommendations animeId={anime.id} />
        </Suspense>
      </div>
    </div>
  );
}

async function AnimeRecommendations({ animeId }: { animeId: string }) {
  const recommendations = await getAnimeRecommendations(animeId).catch((error: unknown) => {
    console.error("[anime/recommendations]", error);
    return [];
  });
  if (recommendations.length === 0) return null;

  return (
    <section className="mt-16" aria-labelledby="anime-recommendations">
      <h2 id="anime-recommendations" className="mb-6 font-display text-sm font-bold uppercase tracking-[0.2em] text-paper">
        Similar anime
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
        {recommendations.map(({ sharedGenres, sharedStudio, ...anime }) => {
          const reasons = sharedGenres.length > 0 ? [`Shared genres: ${sharedGenres.join(", ")}`] : [];
          if (sharedStudio) reasons.push(`Same studio: ${sharedStudio}`);

          return (
            <li key={anime.slug} className="flex flex-col gap-2 [&>article]:flex-1">
              <AnimeCard data={anime} />
              <p className="text-xs text-muted">{reasons.join(" · ")}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
