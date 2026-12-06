"use client";

import { useState } from "react";
import Image from "next/image";
import {
  HERO_COVER_QUALITY,
  HERO_COVER_SIZES,
  buildCoverBlurDataUrl,
  isOptimizableImageSrc,
} from "@/lib/cover-image";
import { AnimePoster } from "@/components/ui/anime-poster";

export interface AnimeHeroCoverProps {
  title: string;
  japaneseTitle?: string | null;
  year?: number | null;
  format?: string;
  slug: string;
  heroImage: string | null;
}

/** Responsive anime detail hero poster with ambient blur backdrop and procedural fallback. */
export function AnimeHeroCover({
  title,
  japaneseTitle,
  year,
  format,
  slug,
  heroImage,
}: AnimeHeroCoverProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const canShowImage = Boolean(heroImage && failedSrc !== heroImage);

  return (
    <div className="relative w-full max-w-[380px] aspect-[2/3] sm:aspect-[3/4] rounded-2xl overflow-hidden border border-[#25282C] bg-[#111316] shadow-[0_0_40px_rgba(0,0,0,0.85)] group">
      {canShowImage && heroImage ? (
        <>
          <Image
            src={heroImage}
            alt=""
            aria-hidden
            fill
            sizes={HERO_COVER_SIZES}
            quality={HERO_COVER_QUALITY}
            unoptimized={!isOptimizableImageSrc(heroImage)}
            className="object-cover blur-2xl opacity-40 scale-110 pointer-events-none select-none"
          />
          <Image
            src={heroImage}
            alt={`${title} poster artwork`}
            fill
            priority
            sizes={HERO_COVER_SIZES}
            quality={HERO_COVER_QUALITY}
            placeholder="blur"
            blurDataURL={buildCoverBlurDataUrl(year)}
            unoptimized={!isOptimizableImageSrc(heroImage)}
            onError={() => setFailedSrc(heroImage)}
            className="relative z-10 object-contain object-center transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </>
      ) : (
        <AnimePoster
          title={title}
          japaneseTitle={japaneseTitle}
          year={year}
          format={format}
          slug={slug}
          className="relative z-10 h-full w-full"
        />
      )}
      <div className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />
    </div>
  );
}
