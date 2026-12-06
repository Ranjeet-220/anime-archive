import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CREATOR_OG_SIZE,
  buildCreatorImageMetadata,
  buildCreatorOgData,
  extractCreatorMajorWorks,
  formatCreatorYears,
} from "@/lib/creator-og";

const mockGetPersonBySlug = vi.hoisted(() => vi.fn());

vi.mock("@/lib/data", () => ({
  getPersonBySlug: mockGetPersonBySlug,
}));

import Image, { generateImageMetadata } from "@/app/creator/[slug]/opengraph-image";

describe("creator OG helpers", () => {
  it("formats creator birth and death years", () => {
    expect(formatCreatorYears(1928, 1989)).toBe("1928 — 1989");
    expect(formatCreatorYears(1941, null)).toBe("B. 1941");
    expect(formatCreatorYears(null, 2010)).toBe("D. 2010");
    expect(formatCreatorYears(null, null)).toBeNull();
  });

  it("extracts up to 4 truncated major works from text or deduplicated filmography", () => {
    expect(
      extractCreatorMajorWorks({
        slug: "hayao-miyazaki",
        name: "Hayao Miyazaki",
        majorWorks:
          "Spirited Away, Princess Mononoke, My Neighbor Totoro, Nausicaä of the Valley of the Wind, Howl's Moving Castle",
      })
    ).toEqual([
      "Spirited Away",
      "Princess Mononoke",
      "My Neighbor Totoro",
      "Nausicaä of the Valley of th…",
    ]);

    expect(
      extractCreatorMajorWorks({
        slug: "director-x",
        name: "Director X",
        majorWorks: null,
        directed: [
          { slug: "work-a", title: "Work A", averageRating: 8.1 },
          { slug: "work-b", title: "Work B", averageRating: 9.2 },
        ],
        created: [{ slug: "work-b", title: "Work B", averageRating: 9.2 }],
        credits: [
          { anime: { slug: "work-c", title: "Work C", averageRating: 8.8 } },
        ],
      })
    ).toEqual(["Work B", "Work C", "Work A"]);
  });

  it("builds complete creator OG data with role, lifespan, works count, and major works", () => {
    const data = buildCreatorOgData({
      slug: "satoshi-kon",
      name: "Satoshi Kon",
      japaneseName: "今 敏",
      role: "Director · Writer",
      bornYear: 1963,
      diedYear: 2010,
      birthplace: "Kushiro, Hokkaido, Japan",
      majorWorks: "Perfect Blue, Millennium Actress, Tokyo Godfathers, Paprika",
      directed: [
        { slug: "perfect-blue", title: "Perfect Blue", averageRating: 9.0 },
        { slug: "paprika", title: "Paprika", averageRating: 8.8 },
      ],
      created: [{ slug: "paprika", title: "Paprika", averageRating: 8.8 }],
      credits: [],
    });

    expect(data.name).toBe("Satoshi Kon");
    expect(data.titleSize).toBe(78);
    expect(data.japaneseName).toBe("今 敏");
    expect(data.eyebrow).toBe("Kushiro, Hokkaido, Japan");
    expect(data.yearsLabel).toBe("1963 — 2010");
    expect(data.roleLabel).toBe("DIRECTOR · WRITER");
    expect(data.worksCountLabel).toBe("2 WORKS");
    expect(data.majorWorks).toEqual([
      "Perfect Blue",
      "Millennium Actress",
      "Tokyo Godfathers",
      "Paprika",
    ]);
    expect(data.footerYears).toBe("1963 — 2010");
  });

  it("falls back cleanly when optional creator fields are absent", () => {
    const data = buildCreatorOgData({
      slug: "anon-creator",
      name: "Very Long Historical Japanese Animation Director Name",
      directed: [{ slug: "debut", title: "Debut", averageRating: 7.9 }],
    });

    expect(data.titleSize).toBe(46);
    expect(data.eyebrow).toBe("ANIME CREATOR");
    expect(data.yearsLabel).toBeNull();
    expect(data.roleLabel).toBe("CREATOR");
    expect(data.worksCountLabel).toBe("1 WORK");
    expect(data.majorWorks).toEqual(["Debut"]);
    expect(data.footerYears).toBe("1917 — PRESENT");
  });

  it("builds creator image metadata only when a person exists", () => {
    expect(buildCreatorImageMetadata(null)).toEqual([]);
    expect(buildCreatorImageMetadata({ name: "Makoto Shinkai" })).toEqual([
      {
        id: "default",
        alt: "Makoto Shinkai — Anime Archive",
        ...CREATOR_OG_SIZE,
        contentType: "image/png",
      },
    ]);
  });
});

describe("creator opengraph-image route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns empty metadata and null image when creator is not found", async () => {
    mockGetPersonBySlug.mockResolvedValue(null);

    const meta = await generateImageMetadata({ params: Promise.resolve({ slug: "missing" }) });
    expect(meta).toEqual([]);

    const img = await Image({ params: Promise.resolve({ slug: "missing" }) });
    expect(img).toBeNull();
  });

  it("returns 1200x630 PNG metadata and renders a PNG ImageResponse for a valid creator", async () => {
    mockGetPersonBySlug.mockResolvedValue({
      slug: "hayao-miyazaki",
      name: "Hayao Miyazaki",
      japaneseName: "宮崎駿",
      role: "Director · Animator · Manga artist",
      bornYear: 1941,
      diedYear: null,
      birthplace: "Akebono-cho, Tokyo, Japan",
      majorWorks: "Spirited Away, Princess Mononoke, My Neighbor Totoro",
      directed: [
        { slug: "spirited-away", title: "Spirited Away", averageRating: 9.4 },
      ],
      created: [],
      credits: [],
    });

    const meta = await generateImageMetadata({
      params: Promise.resolve({ slug: "hayao-miyazaki" }),
    });
    expect(meta).toEqual([
      {
        id: "default",
        alt: "Hayao Miyazaki — Anime Archive",
        width: 1200,
        height: 630,
        contentType: "image/png",
      },
    ]);

    const res = await Image({ params: Promise.resolve({ slug: "hayao-miyazaki" }) });
    expect(res).not.toBeNull();
    expect(res?.headers.get("content-type")).toContain("image/png");
    const buffer = await res!.arrayBuffer();
    expect(buffer.byteLength).toBeGreaterThan(1000);
  }, 15_000);
});
