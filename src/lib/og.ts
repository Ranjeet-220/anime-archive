import path from "node:path";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

let spaceGroteskPromise: Promise<Buffer> | undefined;

/** Load the static Space Grotesk font for Satori/ImageResponse rendering. */
export function loadSpaceGrotesk(): Promise<Buffer> {
  if (!spaceGroteskPromise) {
    spaceGroteskPromise = import("node:fs/promises").then(({ readFile }) =>
      readFile(path.join(process.cwd(), "public/fonts/SpaceGrotesk-Static.ttf"))
    );
  }
  return spaceGroteskPromise;
}

/** Choose a display font size that keeps long titles inside the 1200x630 OG card. */
export function getOgTitleSize(title: string): number {
  if (title.length > 34) return 46;
  if (title.length > 26) return 56;
  if (title.length > 18) return 66;
  return 78;
}

/** Build Next.js generateImageMetadata descriptors when an entity exists. */
export function buildOgImageMetadata(name: string | null | undefined) {
  if (!name) return [];
  return [
    {
      id: "default",
      alt: `${name} — Anime Archive`,
      ...OG_IMAGE_SIZE,
      contentType: "image/png",
    },
  ];
}
