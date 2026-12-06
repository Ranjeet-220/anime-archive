import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPrisma = vi.hoisted(() => ({
  anime: { findMany: vi.fn() },
  studio: { findMany: vi.fn() },
  person: { findMany: vi.fn() },
  character: { findMany: vi.fn() },
  era: { findMany: vi.fn() },
  genre: { findMany: vi.fn() },
  quiz: { findMany: vi.fn() },
  tour: { findMany: vi.fn() },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

import sitemap from "@/app/sitemap";

const APP_DIR = path.resolve(process.cwd(), "src/app");

function walkPageFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const pages: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pages.push(...walkPageFiles(fullPath));
    } else if (entry.isFile() && entry.name === "page.tsx") {
      pages.push(fullPath);
    }
  }
  return pages.sort();
}

function toRoutePath(filePath: string): string {
  const rel = path
    .relative(APP_DIR, path.dirname(filePath))
    .replaceAll(path.sep, "/");
  return rel ? `/${rel}` : "/";
}

function classifyStaticPage(filePath: string): {
  isNoIndex: boolean;
  isRedirectOnly: boolean;
} {
  const source = ts.createSourceFile(
    filePath,
    fs.readFileSync(filePath, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );

  let isNoIndex = false;
  let isRedirectOnly = false;

  function visit(node: ts.Node) {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === "robots" &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties) {
        if (
          ts.isPropertyAssignment(prop) &&
          ts.isIdentifier(prop.name) &&
          prop.name.text === "index" &&
          prop.initializer.kind === ts.SyntaxKind.FalseKeyword
        ) {
          isNoIndex = true;
        }
      }
    }

    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "redirect"
    ) {
      isRedirectOnly = true;
    }

    ts.forEachChild(node, visit);
  }

  visit(source);
  return { isNoIndex, isRedirectOnly };
}

function mockEmptyCatalog() {
  mockPrisma.anime.findMany.mockResolvedValue([]);
  mockPrisma.studio.findMany.mockResolvedValue([]);
  mockPrisma.person.findMany.mockResolvedValue([]);
  mockPrisma.character.findMany.mockResolvedValue([]);
  mockPrisma.era.findMany.mockResolvedValue([]);
  mockPrisma.genre.findMany.mockResolvedValue([]);
  mockPrisma.quiz.findMany.mockResolvedValue([]);
  mockPrisma.tour.findMany.mockResolvedValue([]);
}

describe("sitemap.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEmptyCatalog();
  });

  it("includes every public static route and excludes admin, noindex, and redirect routes", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    const paths = new Set(urls.map((u) => new URL(u).pathname + new URL(u).search));

    expect(paths.size).toBe(urls.length);

    const staticPages = walkPageFiles(APP_DIR)
      .map((filePath) => ({
        route: toRoutePath(filePath),
        ...classifyStaticPage(filePath),
      }))
      .filter((page) => !page.route.includes("["));

    expect(staticPages.length).toBeGreaterThan(0);

    for (const page of staticPages) {
      const isPrivateOrRedirect =
        page.route === "/admin" ||
        page.route.startsWith("/admin/") ||
        page.isNoIndex ||
        page.isRedirectOnly;

      if (isPrivateOrRedirect) {
        expect(paths.has(page.route), `${page.route} should NOT be in sitemap`).toBe(
          false
        );
      } else {
        expect(paths.has(page.route), `${page.route} MUST appear in sitemap`).toBe(
          true
        );
      }
    }
  });

  it("includes genres, quizzes, tours, and catalog dynamic routes", async () => {
    const updated = new Date("2026-12-06T00:00:00.000Z");
    mockPrisma.anime.findMany.mockResolvedValue([{ slug: "akira", updatedAt: updated }]);
    mockPrisma.studio.findMany.mockResolvedValue([
      { slug: "studio-ghibli", updatedAt: updated },
    ]);
    mockPrisma.person.findMany.mockResolvedValue([
      { slug: "hayao-miyazaki", updatedAt: updated },
    ]);
    mockPrisma.character.findMany.mockResolvedValue([{ slug: "spike-spiegel" }]);
    mockPrisma.era.findMany.mockResolvedValue([{ slug: "golden-age" }]);
    mockPrisma.genre.findMany.mockResolvedValue([
      { slug: "science-fiction" },
      { slug: "action" },
    ]);
    mockPrisma.quiz.findMany.mockResolvedValue([
      { slug: "mecha-origins", updatedAt: updated },
    ]);
    mockPrisma.tour.findMany.mockResolvedValue([
      { slug: "tezuka-to-ghibli", updatedAt: updated },
    ]);

    const entries = await sitemap();
    const byRoute = new Map(
      entries.map((e) => {
        const u = new URL(e.url);
        return [`${u.pathname}${u.search}`, e];
      })
    );

    expect(byRoute.has("/anime/akira")).toBe(true);
    expect(byRoute.has("/studio/studio-ghibli")).toBe(true);
    expect(byRoute.has("/creator/hayao-miyazaki")).toBe(true);
    expect(byRoute.has("/character/spike-spiegel")).toBe(true);
    expect(byRoute.has("/timeline/golden-age")).toBe(true);
    expect(byRoute.has("/anime?genre=science-fiction")).toBe(true);
    expect(byRoute.has("/anime?genre=action")).toBe(true);
    expect(byRoute.get("/quiz/mecha-origins")?.lastModified).toEqual(updated);
    expect(byRoute.get("/tour/tezuka-to-ghibli")?.lastModified).toEqual(updated);

    expect(mockPrisma.quiz.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isPublished: true } })
    );
    expect(mockPrisma.tour.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { published: true } })
    );
  });

  it("still returns static routes if the database is unreachable", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.anime.findMany.mockRejectedValue(new Error("DB down"));

    const entries = await sitemap();
    const paths = new Set(entries.map((e) => new URL(e.url).pathname));

    expect(paths.has("/")).toBe(true);
    expect(paths.has("/genres")).toBe(true);
    expect(paths.has("/collections")).toBe(true);
    expect(paths.has("/quizzes")).toBe(true);
    expect(paths.has("/tours")).toBe(true);
    expect(errorSpy).toHaveBeenCalledTimes(1);

    errorSpy.mockRestore();
  });
});
