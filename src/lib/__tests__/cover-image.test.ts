import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import {
  DEFAULT_COVER_SIZES,
  HERO_COVER_SIZES,
  buildCoverBlurDataUrl,
  isOptimizableImageSrc,
} from "@/lib/cover-image";
import { CoverArt } from "@/components/ui/anime-card";
import { AnimeHeroCover } from "@/components/anime/anime-hero-cover";

describe("cover image helpers", () => {
  it("detects optimizable local and configured AniList cover URLs", () => {
    expect(isOptimizableImageSrc("/anime-cards/akira.webp")).toBe(true);
    expect(isOptimizableImageSrc("/images/akira-hero.jpg")).toBe(true);
    expect(
      isOptimizableImageSrc(
        "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1.jpg"
      )
    ).toBe(true);

    expect(isOptimizableImageSrc("//cdn.example.com/a.jpg")).toBe(false);
    expect(isOptimizableImageSrc("http://s4.anilist.co/a.jpg")).toBe(false);
    expect(isOptimizableImageSrc("https://other.example.com/a.jpg")).toBe(false);
    expect(isOptimizableImageSrc("data:image/png;base64,AAA")).toBe(false);
    expect(isOptimizableImageSrc(null)).toBe(false);
  });

  it("builds a base64 SVG blur placeholder tinted by era", () => {
    const uri = buildCoverBlurDataUrl(1988);
    expect(uri.startsWith("data:image/svg+xml;base64,")).toBe(true);

    const decoded = Buffer.from(
      uri.replace("data:image/svg+xml;base64,", ""),
      "base64"
    ).toString("utf8");
    expect(decoded).toContain("<svg");
    expect(decoded).toContain("#14141c");
    expect(decoded).toContain("#c8383f");
  });
});

describe("CoverArt and AnimeHeroCover", () => {
  it("renders next/image with sizes, quality, and blur placeholder when coverUrl is present", () => {
    const html = renderToStaticMarkup(
      createElement(CoverArt, {
        title: "Akira",
        year: 1988,
        format: "MOVIE",
        slug: "akira",
        coverUrl: "/anime-cards/akira.webp",
      })
    );

    expect(html).toContain("/_next/image");
    expect(html).toContain("q=");
    expect(html).toContain(`sizes="${DEFAULT_COVER_SIZES}"`);
    expect(html).toContain("data:image/svg+xml;base64,");
    expect(html).toContain('alt="Akira cover artwork"');
  });

  it("configures Next.js image qualities and AniList remotePatterns", () => {
    expect(nextConfig.images?.qualities).toEqual([75, 80, 85]);
    expect(nextConfig.images?.remotePatterns).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ protocol: "https", hostname: "s4.anilist.co" }),
      ])
    );
  });

  it("bypasses Next optimizer for unconfigured external hosts while keeping blur placeholder", () => {
    const html = renderToStaticMarkup(
      createElement(CoverArt, {
        title: "Custom",
        year: 2020,
        coverUrl: "https://unconfigured.example/cover.jpg",
      })
    );

    expect(html).toContain('src="https://unconfigured.example/cover.jpg"');
    expect(html).not.toContain("/_next/image");
    expect(html).toContain("data:image/svg+xml;base64,");
  });

  it("keeps the procedural AnimePoster fallback when coverUrl is absent", () => {
    const html = renderToStaticMarkup(
      createElement(CoverArt, {
        title: "Namakura Gatana",
        japaneseTitle: "なまくら刀",
        year: 1917,
        format: "SHORT",
        slug: "namakura-gatana",
        coverUrl: null,
      })
    );

    expect(html).toContain("<svg");
    expect(html).toContain('aria-label="Namakura Gatana poster artwork"');
    expect(html).not.toContain("<img");
  });

  it("renders AnimeHeroCover with responsive next/image or procedural poster fallback", () => {
    const withImage = renderToStaticMarkup(
      createElement(AnimeHeroCover, {
        title: "Akira",
        year: 1988,
        format: "MOVIE",
        slug: "akira",
        heroImage: "/images/akira-hero.jpg",
      })
    );
    expect(withImage).toContain("/_next/image");
    expect(withImage).toContain(`sizes="${HERO_COVER_SIZES}"`);
    expect(withImage).toContain('alt="Akira poster artwork"');
    expect(withImage).not.toContain('alt="Akira poster artwork" loading="lazy"');

    const fallback = renderToStaticMarkup(
      createElement(AnimeHeroCover, {
        title: "Akira",
        year: 1988,
        format: "MOVIE",
        slug: "akira",
        heroImage: null,
      })
    );
    expect(fallback).toContain("<svg");
    expect(fallback).not.toContain("<img");
  });
});
