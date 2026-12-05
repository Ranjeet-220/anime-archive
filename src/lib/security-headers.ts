export interface SecurityHeaderOptions {
  isDev?: boolean;
  siteUrl?: string;
}

/**
 * Builds a conservative Content-Security-Policy string tailored for Next.js
 * App Router hydration, inline JSON-LD metadata, self-hosted fonts, AniList
 * cover art, and Three.js / troika-three-text WebGL workers.
 */
export function buildContentSecurityPolicy({
  isDev = process.env.NODE_ENV === "development",
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL,
}: SecurityHeaderOptions = {}): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' blob:${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://s4.anilist.co",
    "font-src 'self' data:",
    "connect-src 'self' blob: data:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (!isDev && siteUrl?.startsWith("https://")) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

/**
 * Returns the standard security response headers applied to every route.
 */
export function getSecurityHeaders(options: SecurityHeaderOptions = {}) {
  return [
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    },
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(options),
    },
  ];
}
