import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import AnimeCatalogError from "@/app/anime/error";
import AdminError from "@/app/admin/error";
import { resolveErrorRetry } from "@/components/ui/route-error-fallback";

describe("route error boundaries", () => {
  it("prefers retry over reset when resolving the recovery handler", () => {
    const retry = vi.fn();
    const reset = vi.fn();

    resolveErrorRetry({ retry, reset })();
    expect(retry).toHaveBeenCalledTimes(1);
    expect(reset).not.toHaveBeenCalled();

    resolveErrorRetry({ reset })();
    expect(reset).toHaveBeenCalledTimes(1);

    expect(() => resolveErrorRetry({})()).not.toThrow();
  });

  it("renders /anime error boundary with retry action, safe fallbacks, and no leaked message", () => {
    const err = Object.assign(new Error("SENSITIVE_DB_CONNECTION_STRING"), {
      digest: "anime-err-42",
    });
    const html = renderToStaticMarkup(
      createElement(AnimeCatalogError, { error: err, retry: vi.fn(), reset: vi.fn() })
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain("Could not load the anime catalog");
    expect(html).toContain("digest: anime-err-42");
    expect(html).toContain("Try Again");
    expect(html).toContain('href="/anime"');
    expect(html).toContain("Reset filters");
    expect(html).toContain('href="/"');
    expect(html).not.toContain("SENSITIVE_DB_CONNECTION_STRING");
  });

  it("renders /admin error boundary with retry action, admin/home fallbacks, and omits empty digest", () => {
    const err = new Error("INTERNAL_STACK_TRACE");
    const html = renderToStaticMarkup(
      createElement(AdminError, { error: err, reset: vi.fn() })
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain("Admin workspace error");
    expect(html).not.toContain("digest:");
    expect(html).toContain("Try Again");
    expect(html).toContain('href="/admin"');
    expect(html).toContain("Admin dashboard");
    expect(html).toContain('href="/"');
    expect(html).toContain("Back to archive");
    expect(html).not.toContain("INTERNAL_STACK_TRACE");
  });
});
