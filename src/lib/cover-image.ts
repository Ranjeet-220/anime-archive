import { getEraPosterPalette } from "@/components/ui/anime-poster";

export const DEFAULT_COVER_SIZES =
  "(min-width: 1536px) 16vw, (min-width: 1280px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw";
export const DEFAULT_COVER_QUALITY = 80;

export const HERO_COVER_SIZES =
  "(min-width: 1024px) 380px, (min-width: 640px) 380px, 92vw";
export const HERO_COVER_QUALITY = 85;

const CONFIGURED_IMAGE_HOSTS = new Set(["s4.anilist.co"]);

/** Return true when `src` can be served through Next.js image optimization. */
export function isOptimizableImageSrc(src: string | null | undefined): boolean {
  if (!src) return false;
  const trimmed = src.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" && CONFIGURED_IMAGE_HOSTS.has(parsed.hostname)
    );
  } catch {
    return false;
  }
}

/** Build a lightweight era-tinted SVG blur placeholder data URL for cover images. */
export function buildCoverBlurDataUrl(year?: number | null): string {
  const palette = getEraPosterPalette(year ?? null);
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 32">',
    "<defs>",
    '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    `<stop offset="0%" stop-color="${palette.bg[0]}"/>`,
    `<stop offset="100%" stop-color="${palette.bg[1]}"/>`,
    "</linearGradient>",
    '<radialGradient id="a" cx="35%" cy="30%" r="65%">',
    `<stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.35"/>`,
    `<stop offset="100%" stop-color="${palette.bg[1]}" stop-opacity="0"/>`,
    "</radialGradient>",
    "</defs>",
    '<rect width="24" height="32" fill="url(#g)"/>',
    '<rect width="24" height="32" fill="url(#a)"/>',
    "</svg>",
  ].join("");

  if (typeof Buffer !== "undefined") {
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  }
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
