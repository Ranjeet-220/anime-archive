/** Select a random slug from a non-empty list, or return null when empty. */
export function pickRandomSlug(
  slugs: readonly string[],
  randomFn: () => number = Math.random
): string | null {
  if (slugs.length === 0) return null;
  const raw = randomFn();
  const clamped = Number.isFinite(raw)
    ? Math.min(Math.max(raw, 0), 0.999999999999)
    : 0;
  const index = Math.floor(clamped * slugs.length);
  return slugs[index] ?? null;
}

/** Build the destination path for a random anime redirect, falling back to /anime. */
export function buildRandomAnimeRedirectPath(
  slug: string | null | undefined
): string {
  const trimmed = slug?.trim();
  if (!trimmed) return "/anime";
  return `/anime/${encodeURIComponent(trimmed)}`;
}
