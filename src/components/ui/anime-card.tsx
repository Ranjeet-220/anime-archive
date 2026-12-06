"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { FORMAT_LABELS } from "@/lib/format";
import {
  DEFAULT_COVER_QUALITY,
  DEFAULT_COVER_SIZES,
  buildCoverBlurDataUrl,
  isOptimizableImageSrc,
} from "@/lib/cover-image";
import { cn } from "@/lib/utils";
import { AnimePoster } from "@/components/ui/anime-poster";
import { BookmarkButton } from "@/components/ui/bookmark-button";
import { IMDbRatingBadge } from "@/components/ui/imdb-rating-badge";

export interface AnimeCardData {
  slug: string;
  title: string;
  japaneseTitle?: string | null;
  year?: number | null;
  format: string;
  episodeCount?: number | null;
  averageRating?: number;
  coverUrl?: string | null;
  studio?: { slug: string; name: string } | null;
  genres?: { slug: string; name: string }[];
  compact?: boolean;
}

export interface CoverArtProps {
  title: string;
  japaneseTitle?: string | null;
  year?: number | null;
  format?: string;
  slug?: string;
  coverUrl?: string | null;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  quality?: number;
  priority?: boolean;
  objectFit?: "cover" | "contain";
}

export function CoverArt({
  title,
  japaneseTitle,
  year,
  format,
  slug,
  coverUrl,
  className,
  imgClassName,
  sizes = DEFAULT_COVER_SIZES,
  quality = DEFAULT_COVER_QUALITY,
  priority = false,
  objectFit = "cover",
}: CoverArtProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const hasError = Boolean(coverUrl && failedUrl === coverUrl);

  if (coverUrl && !hasError) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={coverUrl}
          alt={`${title} cover artwork`}
          fill
          sizes={sizes}
          quality={quality}
          priority={priority}
          placeholder="blur"
          blurDataURL={buildCoverBlurDataUrl(year)}
          unoptimized={!isOptimizableImageSrc(coverUrl)}
          onError={() => setFailedUrl(coverUrl)}
          className={cn(
            objectFit === "contain" ? "object-contain object-center" : "object-cover",
            imgClassName
          )}
        />
      </div>
    );
  }

  return (
    <div aria-hidden className={cn("relative overflow-hidden font-jp", className)}>
      <AnimePoster
        title={title}
        japaneseTitle={japaneseTitle}
        year={year}
        format={format}
        slug={slug}
        className="absolute inset-0 h-full w-full"
      />
      <span className="sr-only">{title}</span>
    </div>
  );
}

export function AnimeCard({
  data,
  priority = false,
}: {
  data: AnimeCardData;
  priority?: boolean;
}) {
  const formatStr = FORMAT_LABELS[data.format as keyof typeof FORMAT_LABELS] ?? data.format;
  const metaText = data.year ? `${data.year} · ${formatStr}` : formatStr;
  const hasRating = typeof data.averageRating === "number" && data.averageRating > 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-charcoal transition-colors hover:border-line-2">
      {/* Poster Container with subtle zoom */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#0A0C0E]">
        <Link href={`/anime/${data.slug}`} className="block h-full w-full relative" aria-label={data.title}>
          <CoverArt
            title={data.title}
            japaneseTitle={data.japaneseTitle}
            year={data.year}
            format={data.format}
            slug={data.slug}
            coverUrl={data.coverUrl}
            priority={priority}
            sizes={DEFAULT_COVER_SIZES}
            quality={DEFAULT_COVER_QUALITY}
            className="h-full w-full"
          />
          {/* Subtle bottom gradient shadow */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#111316] via-transparent to-black/25 opacity-80 group-hover:opacity-60 transition-opacity" />
        </Link>

        <IMDbRatingBadge slug={data.slug} className="pointer-events-none absolute left-1 top-2.5 z-10 min-[360px]:left-2.5" />

        {/* Bookmark Action */}
        <div className="absolute top-2.5 right-1 z-10 min-[360px]:right-2.5">
          <BookmarkButton slug={data.slug} className="h-11 w-11 rounded bg-black/60 backdrop-blur-md border border-white/10 hover:border-crimson-500 hover:text-crimson-400" />
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5 pt-2.5">
        <div>
          <Link href={`/anime/${data.slug}`} className="block">
            <h3 className="font-display text-base font-semibold tracking-tight text-[#F2F2F2] transition-colors group-hover:text-crimson-400 line-clamp-2">
              {data.title}
            </h3>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm text-muted">{metaText}</p>
            {hasRating && (
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <Star size={12} aria-hidden="true" />
                Archive {data.averageRating?.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
