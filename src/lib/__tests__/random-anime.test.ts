import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildRandomAnimeRedirectPath,
  pickRandomSlug,
} from "@/lib/random-anime";

const mockGetAnimeSlugs = vi.hoisted(() => vi.fn());

vi.mock("@/lib/data", () => ({
  getAnimeSlugs: mockGetAnimeSlugs,
}));

import { GET } from "@/app/anime/random/route";

describe("random anime helpers", () => {
  it("returns null for an empty slug list", () => {
    expect(pickRandomSlug([])).toBeNull();
  });

  it("selects slugs across the range and clamps edge random values", () => {
    const slugs = ["akira", "cowboy-bebop", "spirited-away"];

    expect(pickRandomSlug(["only-one"], () => 0.9)).toBe("only-one");
    expect(pickRandomSlug(slugs, () => 0)).toBe("akira");
    expect(pickRandomSlug(slugs, () => 0.5)).toBe("cowboy-bebop");
    expect(pickRandomSlug(slugs, () => 0.9999)).toBe("spirited-away");
    expect(pickRandomSlug(slugs, () => 1)).toBe("spirited-away");
    expect(pickRandomSlug(slugs, () => -0.5)).toBe("akira");
    expect(pickRandomSlug(slugs, () => Number.NaN)).toBe("akira");
  });

  it("builds a safe redirect path with /anime fallback", () => {
    expect(buildRandomAnimeRedirectPath("akira")).toBe("/anime/akira");
    expect(buildRandomAnimeRedirectPath(null)).toBe("/anime");
    expect(buildRandomAnimeRedirectPath("   ")).toBe("/anime");
  });
});

describe("GET /anime/random", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects with 307 and no-store to a selected anime slug", async () => {
    mockGetAnimeSlugs.mockResolvedValue(["akira", "paprika"]);
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.75);

    const req = new NextRequest("http://localhost:3000/anime/random");
    const res = await GET(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("Location")).toBe("http://localhost:3000/anime/paprika");
    expect(res.headers.get("Cache-Control")).toBe("no-store");

    randomSpy.mockRestore();
  });

  it("falls back to /anime when catalog is empty or throws", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockGetAnimeSlugs.mockResolvedValue([]);

    const emptyRes = await GET(new NextRequest("http://localhost:3000/anime/random"));
    expect(emptyRes.status).toBe(307);
    expect(emptyRes.headers.get("Location")).toBe("http://localhost:3000/anime");
    expect(emptyRes.headers.get("Cache-Control")).toBe("no-store");

    mockGetAnimeSlugs.mockRejectedValue(new Error("DB error"));
    const errRes = await GET(new NextRequest("http://localhost:3000/anime/random"));
    expect(errRes.status).toBe(307);
    expect(errRes.headers.get("Location")).toBe("http://localhost:3000/anime");
    expect(errRes.headers.get("Cache-Control")).toBe("no-store");
    expect(errorSpy).toHaveBeenCalledTimes(1);

    errorSpy.mockRestore();
  });
});
