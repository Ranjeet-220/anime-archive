import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { canonicalAlternates } from "@/lib/canonical";

const APP_DIR = path.resolve(process.cwd(), "src/app");

const NON_INDEXABLE_NOINDEX_ROUTES = new Set([
  "/favorites",
  "/login",
  "/profile",
  "/register",
  "/search/global",
  "/watchlist",
]);

const REDIRECT_ONLY_ROUTES = new Set([
  "/explore",
  "/gallery",
  "/genre/[slug]",
]);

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
  const rel = path.relative(APP_DIR, path.dirname(filePath)).replaceAll(path.sep, "/");
  return rel ? `/${rel}` : "/";
}

function parseSource(filePath: string): ts.SourceFile {
  return ts.createSourceFile(
    filePath,
    fs.readFileSync(filePath, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
}

function collectCanonicalCalls(sourceFile: ts.SourceFile): {
  importsHelper: boolean;
  alternatesHelperCalls: string[];
  hasNoIndexRobots: boolean;
  callsRedirect: boolean;
} {
  let importsHelper = false;
  const alternatesHelperCalls: string[] = [];
  let hasNoIndexRobots = false;
  let callsRedirect = false;

  function visit(node: ts.Node) {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === "@/lib/canonical"
    ) {
      const named = node.importClause?.namedBindings;
      if (named && ts.isNamedImports(named)) {
        for (const el of named.elements) {
          if (el.name.text === "canonicalAlternates") {
            importsHelper = true;
          }
        }
      }
    }

    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === "alternates" &&
      ts.isCallExpression(node.initializer) &&
      ts.isIdentifier(node.initializer.expression) &&
      node.initializer.expression.text === "canonicalAlternates" &&
      node.initializer.arguments.length === 1
    ) {
      alternatesHelperCalls.push(node.initializer.arguments[0].getText(sourceFile));
    }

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
          hasNoIndexRobots = true;
        }
      }
    }

    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "redirect"
    ) {
      callsRedirect = true;
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return { importsHelper, alternatesHelperCalls, hasNoIndexRobots, callsRedirect };
}

describe("canonicalAlternates", () => {
  it("normalizes canonical paths with a leading slash and no trailing slash", () => {
    expect(canonicalAlternates("/")).toEqual({ canonical: "/" });
    expect(canonicalAlternates("/anime")).toEqual({ canonical: "/anime" });
    expect(canonicalAlternates("studios/")).toEqual({ canonical: "/studios" });
    expect(canonicalAlternates(" /timeline/golden-age/ ")).toEqual({
      canonical: "/timeline/golden-age",
    });
  });

  it("ensures every indexable route calls canonicalAlternates and non-indexable routes opt out", () => {
    const pageFiles = walkPageFiles(APP_DIR);
    expect(pageFiles.length).toBeGreaterThan(0);

    // Admin routes inherit robots: { index: false } from src/app/admin/layout.tsx.
    const adminLayoutInfo = collectCanonicalCalls(
      parseSource(path.join(APP_DIR, "admin/layout.tsx"))
    );
    expect(adminLayoutInfo.hasNoIndexRobots).toBe(true);

    for (const filePath of pageFiles) {
      const routePath = toRoutePath(filePath);
      const info = collectCanonicalCalls(parseSource(filePath));

      if (routePath === "/admin" || routePath.startsWith("/admin/")) {
        continue;
      }

      if (REDIRECT_ONLY_ROUTES.has(routePath)) {
        expect(info.callsRedirect, `${routePath} should call redirect()`).toBe(true);
        continue;
      }

      if (NON_INDEXABLE_NOINDEX_ROUTES.has(routePath)) {
        expect(info.hasNoIndexRobots, `${routePath} should set robots.index = false`).toBe(true);
        continue;
      }

      expect(
        info.importsHelper,
        `${routePath} (${path.relative(process.cwd(), filePath)}) must import canonicalAlternates`
      ).toBe(true);
      expect(
        info.alternatesHelperCalls.length,
        `${routePath} must set alternates: canonicalAlternates(...)`
      ).toBe(1);

      const argText = info.alternatesHelperCalls[0];
      if (!routePath.includes("[")) {
        expect(argText).toBe(`"${routePath}"`);
      } else {
        const prefix = routePath.slice(0, routePath.indexOf("["));
        expect(argText.startsWith(`\`${prefix}`)).toBe(true);
      }
    }
  });
});
