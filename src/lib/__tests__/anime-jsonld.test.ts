import { describe, expect, it } from "vitest";
import {
  buildAnimeBreadcrumbJsonLd,
  buildAnimeWorkJsonLd,
  serializeJsonLd,
} from "@/lib/anime-jsonld";

describe("anime JSON-LD helpers", () => {
  it("builds a BreadcrumbList matching Google Rich Results structure", () => {
    const ld = buildAnimeBreadcrumbJsonLd(
      { slug: "akira", title: "Akira" },
      "https://animearchive.example/"
    );

    expect(ld).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://animearchive.example/" },
        { "@type": "ListItem", position: 2, name: "Anime", item: "https://animearchive.example/anime" },
        {
          "@type": "ListItem",
          position: 3,
          name: "Akira",
          item: "https://animearchive.example/anime/akira",
        },
      ],
    });
  });

  it("builds Movie JSON-LD for theatrical films without TVSeries-only fields", () => {
    const ld = buildAnimeWorkJsonLd(
      {
        slug: "akira",
        title: "Akira",
        japaneseTitle: "アキラ",
        synopsis: "Neo-Tokyo cyberpunk landmark.",
        year: 1988,
        releaseDate: new Date("1988-07-16T00:00:00.000Z"),
        endDate: new Date("1988-07-16T00:00:00.000Z"),
        format: "MOVIE",
        episodeCount: 1,
        duration: 124,
        averageRating: 9.24,
        ratingCount: 42,
        studio: { slug: "tms-entertainment", name: "TMS Entertainment" },
        director: { slug: "katsuhiro-otomo", name: "Katsuhiro Otomo" },
        creator: { slug: "katsuhiro-otomo", name: "Katsuhiro Otomo" },
        genres: [{ name: "Science Fiction" }, { name: "Action" }],
      },
      "/images/akira-hero.jpg",
      "https://animearchive.example"
    );

    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("Movie");
    expect(ld.name).toBe("Akira");
    expect(ld.alternateName).toBe("アキラ");
    expect(ld.url).toBe("https://animearchive.example/anime/akira");
    expect(ld.image).toBe("https://animearchive.example/images/akira-hero.jpg");
    expect(ld.datePublished).toBe("1988-07-16");
    expect(ld.duration).toBe("PT124M");
    expect(ld.genre).toEqual(["Science Fiction", "Action"]);
    expect(ld.director).toEqual({
      "@type": "Person",
      name: "Katsuhiro Otomo",
      url: "https://animearchive.example/creator/katsuhiro-otomo",
    });
    expect(ld.productionCompany).toEqual({
      "@type": "Organization",
      name: "TMS Entertainment",
      url: "https://animearchive.example/studio/tms-entertainment",
    });
    expect(ld.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 9.2,
      ratingCount: 42,
      bestRating: 10,
      worstRating: 1,
    });
    expect("numberOfEpisodes" in ld).toBe(false);
    expect("endDate" in ld).toBe(false);
  });

  it("builds TVSeries JSON-LD for episodic formats and preserves external cover URLs", () => {
    const ld = buildAnimeWorkJsonLd(
      {
        slug: "cowboy-bebop",
        title: "Cowboy Bebop",
        year: 1998,
        format: "TV",
        episodeCount: 26,
        duration: 24,
        averageRating: 0,
        ratingCount: 0,
      },
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1.jpg",
      "https://animearchive.example"
    );

    expect(ld["@type"]).toBe("TVSeries");
    expect(ld.image).toBe("https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1.jpg");
    expect(ld.datePublished).toBe("1998");
    expect(ld.numberOfEpisodes).toBe(26);
    expect("aggregateRating" in ld).toBe(false);
  });

  it("escapes < characters when serializing JSON-LD for script tags", () => {
    const serialized = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("<");
    expect(serialized).toContain("\\u003c/script>");
  });
});
