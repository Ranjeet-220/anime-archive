import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  STUDIO_OG_SIZE,
  buildStudioImageMetadata,
  buildStudioOgData,
  formatStudioStatus,
  formatStudioYears,
  getStudioTitleSize,
} from "@/lib/studio-og";

const mockGetStudioBySlug = vi.hoisted(() => vi.fn());

vi.mock("@/lib/data", () => ({
  getStudioBySlug: mockGetStudioBySlug,
}));

import Image, { generateImageMetadata } from "@/app/studio/[slug]/opengraph-image";

describe("studio OG helpers", () => {
  it("scales title font size down for longer studio names", () => {
    expect(getStudioTitleSize("Madhouse")).toBe(78);
    expect(getStudioTitleSize("Production I.G Studios")).toBe(66);
    expect(getStudioTitleSize("Kyoto Animation Co., Ltd. JP")).toBe(56);
    expect(getStudioTitleSize("Very Long Historic Japanese Animation Studio Name")).toBe(46);
  });

  it("formats active, defunct, dissolved, and catalog-fallback year spans", () => {
    expect(formatStudioYears(1985, "Active", [1986, 2023])).toBe("1985 — PRESENT");
    expect(formatStudioYears(2002, "Defunct (2015)", [2004, 2015])).toBe("2002 — 2015");
    expect(
      formatStudioYears(1984, "Dissolved in 2024; legacy carried by Khara", [1995])
    ).toBe("1984 — 2024");
    expect(formatStudioYears(1968, "Defunct", [1974])).toBe("1968 — DEFUNCT");
    expect(formatStudioYears(null, null, [1998, 2001, 2010])).toBe("1998 — 2010");
    expect(formatStudioYears(null, null, [2005])).toBe("2005");
    expect(formatStudioYears(null, null, [])).toBe("ARCHIVE RECORD");
  });

  it("normalizes verbose status labels and tones", () => {
    expect(formatStudioStatus("Active (Bandai Namco Filmworks)")).toEqual({
      statusLabel: "Active",
      statusTone: "ok",
    });
    expect(formatStudioStatus("Revived as Mushi Production (new company) since 1977")).toEqual({
      statusLabel: "Revived",
      statusTone: "ok",
    });
    expect(formatStudioStatus("Defunct (2015)")).toEqual({
      statusLabel: "Defunct",
      statusTone: "warn",
    });
    expect(formatStudioStatus("Dissolved in 2024; legacy carried by Khara")).toEqual({
      statusLabel: "Dissolved",
      statusTone: "warn",
    });
    expect(formatStudioStatus(null)).toEqual({
      statusLabel: null,
      statusTone: "neutral",
    });
  });

  it("builds complete studio OG data with catalog size and top-rated featured works", () => {
    const data = buildStudioOgData({
      slug: "studio-ghibli",
      name: "Studio Ghibli",
      japaneseName: "スタジオジブリ",
      foundedYear: 1985,
      headquarters: "Koganei, Tokyo, Japan",
      status: "Active",
      anime: [
        { title: "My Neighbor Totoro", year: 1988, averageRating: 8.9 },
        { title: "Spirited Away", year: 2001, averageRating: 9.4 },
        { title: "Tales from Earthsea", year: 2006, averageRating: 6.8 },
        { title: "Princess Mononoke", year: 1997, averageRating: 9.2 },
        { title: "Howl's Moving Castle", year: 2004, averageRating: 9.0 },
      ],
    });

    expect(data.title).toBe("Studio Ghibli");
    expect(data.titleSize).toBe(78);
    expect(data.japaneseName).toBe("スタジオジブリ");
    expect(data.eyebrow).toBe("Koganei, Tokyo, Japan");
    expect(data.yearsLabel).toBe("1985 — PRESENT");
    expect(data.catalogLabel).toBe("5 WORKS");
    expect(data.statusLabel).toBe("Active");
    expect(data.statusTone).toBe("ok");
    expect(data.featuredWorks).toEqual([
      "Spirited Away",
      "Princess Mononoke",
      "Howl's Moving Castle",
      "My Neighbor Totoro",
    ]);
    expect(data.footerYears).toBe("1985 — PRESENT");
  });

  it("handles singular work count and empty defaults gracefully", () => {
    const data = buildStudioOgData({
      slug: "new-studio",
      name: "New Studio",
      anime: [{ title: "First Feature", year: 2025, averageRating: 8.1 }],
    });

    expect(data.eyebrow).toBe("ANIMATION STUDIO");
    expect(data.yearsLabel).toBe("2025");
    expect(data.catalogLabel).toBe("1 WORK");
    expect(data.footerYears).toBe("2025");

    const empty = buildStudioOgData({
      slug: "empty-studio",
      name: "Empty Studio",
      anime: [],
    });
    expect(empty.yearsLabel).toBe("ARCHIVE RECORD");
    expect(empty.catalogLabel).toBe("0 WORKS");
    expect(empty.footerYears).toBe("1917 — PRESENT");
  });

  it("builds image metadata descriptors only when a studio exists", () => {
    expect(buildStudioImageMetadata(null)).toEqual([]);
    expect(buildStudioImageMetadata({ name: "Madhouse" })).toEqual([
      {
        id: "default",
        alt: "Madhouse — Anime Archive",
        ...STUDIO_OG_SIZE,
        contentType: "image/png",
      },
    ]);
  });
});

describe("studio opengraph-image route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns empty metadata and null image when studio is not found", async () => {
    mockGetStudioBySlug.mockResolvedValue(null);

    const meta = await generateImageMetadata({ params: Promise.resolve({ slug: "missing" }) });
    expect(meta).toEqual([]);

    const img = await Image({ params: Promise.resolve({ slug: "missing" }) });
    expect(img).toBeNull();
  });

  it("returns 1200x630 PNG metadata and renders a PNG ImageResponse for a valid studio", async () => {
    mockGetStudioBySlug.mockResolvedValue({
      slug: "madhouse",
      name: "Madhouse",
      japaneseName: "マッドハウス",
      foundedYear: 1972,
      headquarters: "Nakano, Tokyo, Japan",
      status: "Active",
      anime: [
        { title: "Perfect Blue", year: 1998, averageRating: 9.1 },
        { title: "Paprika", year: 2006, averageRating: 8.7 },
      ],
    });

    const meta = await generateImageMetadata({ params: Promise.resolve({ slug: "madhouse" }) });
    expect(meta).toEqual([
      {
        id: "default",
        alt: "Madhouse — Anime Archive",
        width: 1200,
        height: 630,
        contentType: "image/png",
      },
    ]);

    const res = await Image({ params: Promise.resolve({ slug: "madhouse" }) });
    expect(res).not.toBeNull();
    expect(res?.headers.get("content-type")).toContain("image/png");
    const buffer = await res!.arrayBuffer();
    expect(buffer.byteLength).toBeGreaterThan(1000);
  }, 15_000);
});
