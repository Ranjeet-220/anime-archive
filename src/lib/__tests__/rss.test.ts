import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RSS_FEED_LIMIT, buildRssFeedXml, escapeXml } from "@/lib/rss";
import robots from "@/app/robots";

const mockGetRecentUpdatedAnime = vi.hoisted(() => vi.fn());

vi.mock("@/lib/data", () => ({
  getRecentUpdatedAnime: mockGetRecentUpdatedAnime,
}));

import { GET } from "@/app/feed.xml/route";

describe("RSS feed helpers", () => {
  it("escapes XML special characters and strips invalid control bytes", () => {
    expect(escapeXml(`A & B <tag> "quote" 'single'\u0000\u0007`)).toBe(
      "A &amp; B &lt;tag&gt; &quot;quote&quot; &apos;single&apos;"
    );
  });

  it("builds valid RSS 2.0 XML with escaped fields, categories, and RFC 822 dates", () => {
    const updated = new Date("2026-12-06T05:00:00.000Z");
    const xml = buildRssFeedXml(
      [
        {
          slug: "akira",
          title: "Akira & Neo-Tokyo",
          japaneseTitle: "アキラ",
          synopsis: "Cyberpunk <landmark> film.",
          year: 1988,
          format: "MOVIE",
          updatedAt: updated,
          studio: { name: "TMS Entertainment" },
          era: { name: "Golden Age" },
          genres: [{ name: "Science Fiction" }, { name: "Golden Age" }],
        },
      ],
      "https://animearchive.example/"
    );

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain(
      '<atom:link href="https://animearchive.example/feed.xml" rel="self" type="application/rss+xml" />'
    );
    expect(xml).toContain(`<lastBuildDate>${updated.toUTCString()}</lastBuildDate>`);
    expect(xml).toContain("<title>Akira &amp; Neo-Tokyo (1988)</title>");
    expect(xml).toContain("<link>https://animearchive.example/anime/akira</link>");
    expect(xml).toContain(
      '<guid isPermaLink="true">https://animearchive.example/anime/akira</guid>'
    );
    expect(xml).toContain(`<pubDate>${updated.toUTCString()}</pubDate>`);
    expect(xml).toContain(
      "<description>Cyberpunk &lt;landmark&gt; film. [アキラ · Film · Studio: TMS Entertainment · Era: Golden Age]</description>"
    );
    expect(xml.match(/<category>Golden Age<\/category>/g)).toHaveLength(1);
    expect(xml).toContain("<category>Film</category>");
    expect(xml).toContain("<category>Science Fiction</category>");
  });

  it("caps feed output to 50 items", () => {
    const items = Array.from({ length: 65 }, (_, i) => ({
      slug: `anime-${i + 1}`,
      title: `Anime ${i + 1}`,
      format: "TV",
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    }));

    const xml = buildRssFeedXml(items, "https://animearchive.example");
    expect(xml.match(/<item>/g)).toHaveLength(RSS_FEED_LIMIT);
    expect(xml).toContain("Anime 50");
    expect(xml).not.toContain("Anime 51");
  });
});

describe("GET /feed.xml", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 RSS XML for the 50 most recently updated anime", async () => {
    mockGetRecentUpdatedAnime.mockResolvedValue([
      {
        slug: "cowboy-bebop",
        title: "Cowboy Bebop",
        japaneseTitle: "カウボーイビバップ",
        synopsis: "Space bounty hunters.",
        year: 1998,
        format: "TV",
        updatedAt: new Date("2026-12-05T12:00:00.000Z"),
        studio: { name: "Sunrise" },
        era: { name: "Golden Age" },
        genres: [{ name: "Sci-Fi" }],
      },
    ]);

    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe(
      "application/rss+xml; charset=utf-8"
    );
    expect(res.headers.get("Cache-Control")).toBe(
      "public, max-age=300, s-maxage=300"
    );
    expect(mockGetRecentUpdatedAnime).toHaveBeenCalledWith(50);

    const body = await res.text();
    expect(body).toContain("<title>Cowboy Bebop (1998)</title>");
  });

  it("returns 503 with valid empty RSS XML if loading anime fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockGetRecentUpdatedAnime.mockRejectedValue(new Error("DB unavailable"));

    const res = await GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("Content-Type")).toBe(
      "application/rss+xml; charset=utf-8"
    );
    expect(res.headers.get("Cache-Control")).toBe("no-store");

    const body = await res.text();
    expect(body).toContain("<rss version=\"2.0\"");
    expect(body).not.toContain("<item>");
    expect(errorSpy).toHaveBeenCalledTimes(1);

    errorSpy.mockRestore();
  });
});

describe("RSS discovery in robots.ts and layout.tsx", () => {
  it("lists /feed.xml alongside /sitemap.xml in robots.ts", () => {
    const config = robots();
    expect(Array.isArray(config.sitemap)).toBe(true);
    expect(config.sitemap).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/\/sitemap\.xml$/),
        expect.stringMatching(/\/feed\.xml$/),
      ])
    );
  });

  it("registers the RSS alternate link in layout.tsx head", () => {
    const layoutSource = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/layout.tsx"),
      "utf8"
    );
    expect(layoutSource).toContain('rel="alternate"');
    expect(layoutSource).toContain('type="application/rss+xml"');
    expect(layoutSource).toContain('href="/feed.xml"');
  });
});
