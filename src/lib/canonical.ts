/**
 * Returns normalized Next.js `alternates` metadata with a canonical path.
 */
export function canonicalAlternates(path: string): { canonical: string } {
  const trimmed = path.trim();
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const normalized = withLeadingSlash === "/" ? "/" : withLeadingSlash.replace(/\/+$/, "");
  return { canonical: normalized };
}
