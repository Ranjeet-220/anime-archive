import { getIMDbRating } from "@/lib/anime-imdb";
import { cn } from "@/lib/utils";

export function IMDbRatingBadge({ slug, className }: { slug: string; className?: string }) {
  const rating = getIMDbRating(slug);
  const score = rating?.score?.toFixed(1);
  const label = rating?.seriesOverall ? "IMDb series rating" : "IMDb rating";

  return (
    <span
      className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-amber-300/25 bg-[#17150f] px-2 py-1 text-xs leading-none text-amber-200", className)}
      title={score ? `${label} ${score} out of 10` : "IMDb rating unavailable"}
    >
      <span className="font-bold">IMDb</span>
      {rating?.seriesOverall && <span className="sr-only">series rating</span>}
      <span className="text-sm leading-none font-bold tabular-nums">{score ?? "—"}</span>
      <span className="sr-only">{score ? "out of 10" : "rating unavailable"}</span>
    </span>
  );
}
