import Image from "next/image";
import { ArrowUpRight, Film } from "lucide-react";
import { isFreeWatchLink, type WatchLink } from "@/lib/anime-viewing";

const platformLogos: Readonly<Record<string, string>> = {
  "Amazon MX Player": "amazon-mx-player",
  "Ani-One India on YouTube": "youtube",
  "Animax on Prime Video": "animax-prime",
  "Anime Times on Prime Video": "anime-times-prime",
  Crunchyroll: "crunchyroll",
  "Crunchyroll on Prime Video": "crunchyroll-prime",
  JioHotstar: "jiohotstar",
  "Movie Sphere+": "movie-sphere",
  "Muse Asia on YouTube": "youtube",
  Netflix: "netflix",
  Plex: "plex",
  "Prime Video": "prime-video",
  "Prime Video Store": "prime-video-store",
  SonyLIV: "sonyliv",
  "Sony Pictures Amazon Channel": "sony-pictures-prime",
  "Vi Movies & TV": "vi",
  ZEE5: "zee5",
};

function WatchLinkList({ links }: { links: readonly WatchLink[] }) {
  return (
    <ul className="space-y-2">
      {links.map((option) => {
        const logo = Object.hasOwn(platformLogos, option.platform) ? platformLogos[option.platform] : undefined;
        const free = isFreeWatchLink(option);

        return (
          <li key={`${option.platform}-${option.href}-${option.note ?? ""}`}>
            <a
              href={option.href}
              className="flex min-h-14 items-center gap-3 rounded-lg border border-line bg-charcoal px-3 py-2.5 text-sm text-paper hover:border-holo-500/60 focus-visible:outline-2 focus-visible:outline-holo-400"
            >
              {logo ? (
                <Image
                  src={`/streaming-platforms/${logo}.webp`}
                  alt=""
                  width={36}
                  height={36}
                  unoptimized
                  className="size-9 shrink-0 rounded-lg object-contain"
                />
              ) : (
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/5 text-muted">
                  <Film size={17} aria-hidden="true" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{option.platform}</span>
                {option.note && (
                  <span className={free ? "text-xs font-medium text-emerald-300" : "text-xs text-muted"}>
                    {option.note}
                  </span>
                )}
                {option.detail && <span className="block text-xs text-muted">{option.detail}</span>}
              </span>
              <ArrowUpRight size={16} className="shrink-0 text-holo-400" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function WatchOptions({ links, availabilityUrl }: { links: readonly WatchLink[]; availabilityUrl: string }) {
  const free = links.filter(isFreeWatchLink);
  const other = links.filter((link) => !isFreeWatchLink(link));

  return (
    <section id="section-watch" className="rounded-xl border border-[#25282C] bg-[#111316] p-6" aria-labelledby="watch-heading">
      <h2 id="watch-heading" className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-muted">
        Where to watch in India
      </h2>
      <div className="space-y-4">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-paper">Free to watch</h3>
          {free.length ? <WatchLinkList links={free} /> : <p className="text-sm text-muted">No verified free streams in India.</p>}
        </div>
        {other.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-paper">Other viewing options</h3>
            <WatchLinkList links={other} />
          </div>
        )}
      </div>
      <a href={availabilityUrl} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-holo-400 hover:underline">
        Check current availability on JustWatch
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
