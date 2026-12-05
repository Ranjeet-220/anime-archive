import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy, getSecurityHeaders } from "@/lib/security-headers";

describe("security headers", () => {
  it("builds a conservative CSP for production without unsafe-eval", () => {
    const csp = buildContentSecurityPolicy({ isDev: false, siteUrl: "http://localhost:3000" });

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self' 'unsafe-inline' blob:");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).toContain("worker-src 'self' blob:");
    expect(csp).toContain("img-src 'self' data: blob: https://s4.anilist.co");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("enables unsafe-eval only in development and upgrade-insecure-requests on HTTPS production", () => {
    const devCsp = buildContentSecurityPolicy({ isDev: true, siteUrl: "http://localhost:3000" });
    expect(devCsp).toContain("'unsafe-eval'");
    expect(devCsp).not.toContain("upgrade-insecure-requests");

    const httpsCsp = buildContentSecurityPolicy({ isDev: false, siteUrl: "https://animearchive.example" });
    expect(httpsCsp).toContain("upgrade-insecure-requests");
  });

  it("includes required baseline HTTP security headers", () => {
    const headers = Object.fromEntries(
      getSecurityHeaders({ isDev: false }).map((h) => [h.key, h.value])
    );

    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Permissions-Policy"]).toBe(
      "camera=(), microphone=(), geolocation=(), browsing-topics=()"
    );
    expect(headers["Content-Security-Policy"]).toBeTruthy();
  });
});
