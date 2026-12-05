import { getIMDbRating } from "./anime-imdb";
import indiaWatchSnapshot from "./anime-watch-india.json";

export type WatchLink = {
  platform: string;
  href: string;
  note?: string;
  detail?: string;
};

export function isFreeWatchLink(link: WatchLink) {
  return link.note === "Free" || link.note === "Free with ads";
}

type IndiaWatchListing = { path: string; offers: readonly WatchLink[] };

// India offers checked on 04/12/2026. Paths link to the current JustWatch listing.
const indiaWatchBySlug: Readonly<Record<string, IndiaWatchListing>> = indiaWatchSnapshot;

const apothecaryWatch = { platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/G3KHEVDJ7/the-apothecary-diaries" };
const cloverWatch = { platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/GRE50KV36/black-clover" };
const cyberpunkWatch = { platform: "Netflix", href: "https://www.netflix.com/in/title/81054853" };

const watchBySlug: Readonly<Record<string, readonly WatchLink[]>> = {
  "apothecary-diaries": [apothecaryWatch],
  "the-apothecary-diaries-s2": [{ ...apothecaryWatch, note: "Select Season 2" }],
  "apothecary-diaries-season-3": [{ ...apothecaryWatch, note: "Select Season 3" }],
  "aoashi-season-2": [
    { platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/G4PH0WX5J/aoashi", note: "Select Season 2" },
    { platform: "Prime Video", href: "https://www.primevideo.com/detail/0M3OW65W0A6WO5MA3SBUT5E2DI", note: "Crunchyroll channel" },
  ],
  "attack-on-titan-the-final-chapters": [{ platform: "Prime Video", href: "https://www.primevideo.com/detail/0HXAZR61Q5R9MXE6C7D0WJ0H1Q", note: "Subscription" }],
  "black-clover": [cloverWatch],
  "black-clover-season-2": [{ ...cloverWatch, note: "Select the new season" }],
  "cautious-hero-the-hero-is-overpowered-but-overly-cautious": [{
    platform: "Muse Asia on YouTube",
    href: "https://www.youtube.com/playlist?list=PLwLSw1_eDZl0hI_XedalMVIvHcVLOouiv",
    note: "Free",
    detail: "English subtitles",
  }],
  "crayon-shin-chan": [{
    platform: "JioHotstar",
    href: "https://www.hotstar.com/in/shows/shin-chan/1260020929",
    note: "Free with ads",
    detail: "Select episodes · Hindi / Tamil / Telugu",
  }],
  "cyberpunk-edgerunners": [cyberpunkWatch],
  "cyberpunk-edgerunners-2": [{ ...cyberpunkWatch, note: "Select Season 2" }],
  "devils-crest": [{ platform: "Prime Video", href: "https://www.primevideo.com/detail/0J35D20PPSSNACER7Z6BEAHQFW" }],
  "doraemon": [{
    platform: "JioHotstar",
    href: "https://www.hotstar.com/in/shows/doraemon/1260021004",
    note: "Free with ads",
    detail: "Select episodes · Hindi / Tamil / Telugu",
  }],
  "dragon-ball-super-beerus": [{ platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/GT00389311/dragon-ball-super-beerus" }],
  "firefly-wedding": [{ platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/GT00383999/firefly-wedding" }],
  "fool-night": [{ platform: "Netflix", href: "https://www.netflix.com/in/title/81991076" }],
  "magic-knight-rayearth-2026": [{
    platform: "Ani-One India on YouTube",
    href: "https://www.youtube.com/watch?v=XVVD7iX3SVs&list=PLARxafV-LlS8",
    note: "Free",
    detail: "Japanese audio · English subtitles",
  }],
  "my-hero-academia": [{
    platform: "Ani-One India on YouTube",
    href: "https://www.youtube.com/watch?v=UrWfd2XQrig&list=PLebNsrMbbA7g",
    note: "Free",
    detail: "Season 1 · Hindi dub",
  }],
  "jujutsu-kaisen": [{
    platform: "Ani-One India on YouTube",
    href: "https://www.youtube.com/watch?v=1Id_f3GDlus&list=PLhpMvmtHsuqJOi2FOwdAiCNJpVKnES21j",
    note: "Free",
    detail: "Season 1 · Hindi dub",
  }],
  "jujutsu-kaisen-s2": [
    {
      platform: "Ani-One India on YouTube",
      href: "https://www.youtube.com/watch?v=lmOnPM_8XD0&list=PLhpMvmtHsuqKrA0ou_9w_SkBRotqqeB0v",
      note: "Free",
      detail: "Hidden Inventory / Premature Death · Hindi dub",
    },
    {
      platform: "Ani-One India on YouTube",
      href: "https://www.youtube.com/watch?v=MDI1ZxY8Wvc&list=PLhpMvmtHsuqK0LqbMpsmx5vLhx5rtmaiM",
      note: "Free",
      detail: "Shibuya Incident · Hindi dub",
    },
  ],
  "ranma-half-season-3": [{ platform: "Netflix", href: "https://www.netflix.com/in/title/81171925", note: "Select Season 3" }],
  "the-vermilion-mask": [{ platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/GT00384015/the-vermilion-mask" }],
  "bang-dream-ave-mujica-prima-aurora": [{ platform: "Japanese theatrical release", href: "https://prtimes.jp/main/html/rd/p/000009657.000014827.html", note: "Distributor announcement" }],
  grotesqqque: [{ platform: "Japanese theatrical release", href: "https://movie-gtq123.com/", note: "Official film site" }],
  "resonance-from-the-heart": [{ platform: "Japanese theatrical release", href: "https://rakuen-tsuiho-r.com/", note: "Official film site" }],
  "takopis-original-sin-thank-you-see-you-tomorrow": [{ platform: "Japanese theatrical release", href: "https://klockworx.com/movies/23061/", note: "Distributor listing" }],
  "votoms-die-graue-hexe": [{ platform: "Japanese theatrical release", href: "https://www.votoms-gh.com/", note: "Official film site" }],
  "witch-on-the-holy-night": [{ platform: "Japanese theatrical release", href: "https://mahoyo-movie.com/", note: "Official film site" }],
  "fullmetal-alchemist-brotherhood": [{ platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/GRGGPG93R/fullmetal-alchemist-brotherhood" }],
  "demon-slayer": [{ platform: "Crunchyroll", href: "https://www.crunchyroll.com/series/GY5P48XEY/demon-slayer-kimetsu-no-yaiba" }],
};

export function getAnimeViewing(slug: string, title: string) {
  const imdb = getIMDbRating(slug);
  const query = encodeURIComponent(title);
  const listing = Object.hasOwn(indiaWatchBySlug, slug) ? indiaWatchBySlug[slug] : undefined;
  const officialLinks = Object.hasOwn(watchBySlug, slug) ? watchBySlug[slug] : [];
  const offers = listing?.offers ?? [];
  const links = officialLinks.filter((official) =>
    !offers.some((offer) => isFreeWatchLink(offer) && official.href === offer.href)
  );
  const additionalOffers = offers.filter((offer) =>
    !links.some((link) => link.href === offer.href || (!isFreeWatchLink(offer) && link.platform === offer.platform))
  );
  const watch = [...links, ...additionalOffers];

  return {
    imdb,
    imdbUrl: imdb
      ? `https://www.imdb.com/title/${imdb.id}/ratings/`
      : `https://www.imdb.com/find/?q=${query}&s=tt`,
    watch,
    availabilityUrl: listing
      ? `https://www.justwatch.com${listing.path}`
      : `https://www.justwatch.com/in/search?q=${query}`,
  };
}
