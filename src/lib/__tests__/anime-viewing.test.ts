import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WatchOptions } from "@/components/anime/watch-options";
import { getAnimeViewing } from "@/lib/anime-viewing";

describe("anime viewing availability", () => {
  it("returns verified India streaming links for previously missing catalog entries", () => {
    const dbz = getAnimeViewing("dragon-ball-z", "Dragon Ball Z");
    expect(dbz.watch.map((w) => w.platform)).toContain("Netflix");
    expect(dbz.availabilityUrl).toBe("https://www.justwatch.com/in/tv-show/dragon-ball-z");

    const tsukimichi = getAnimeViewing("tsukimichi-moonlit-fantasy", "Tsukimichi: Moonlit Fantasy");
    expect(tsukimichi.watch.map((w) => w.platform)).toEqual(["Crunchyroll", "SonyLIV"]);

    const spider = getAnimeViewing("so-im-a-spider-so-what", "So I'm a Spider, So What?");
    expect(spider.watch.map((w) => w.platform)).toEqual(["Crunchyroll", "SonyLIV"]);

    const doraemon = getAnimeViewing("doraemon", "Doraemon");
    expect(doraemon.watch.map((w) => w.platform)).toEqual(["JioHotstar"]);
    expect(doraemon.availabilityUrl).toContain("justwatch.com/in/search?q=");
  });

  it("merges Muse Asia free YouTube playlist with JustWatch India offers for Cautious Hero", () => {
    const cautious = getAnimeViewing(
      "cautious-hero-the-hero-is-overpowered-but-overly-cautious",
      "Cautious Hero: The Hero Is Overpowered but Overly Cautious"
    );
    expect(cautious.watch.map((w) => w.platform)).toEqual([
      "Muse Asia on YouTube",
      "Crunchyroll",
      "SonyLIV",
      "JioHotstar",
    ]);

    const html = renderToStaticMarkup(
      createElement(WatchOptions, {
        links: cautious.watch,
        availabilityUrl: cautious.availabilityUrl,
      })
    );
    expect(html).toContain("/streaming-platforms/youtube.webp");
    expect(html).toContain("Free to watch");
  });
});
