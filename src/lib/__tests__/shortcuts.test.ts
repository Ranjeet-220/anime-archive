import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  GO_CHORD_ROUTES,
  SHORTCUT_GROUPS,
  isEditableTarget,
  resolveGoChordRoute,
  shouldOpenShortcutsHelp,
} from "@/lib/shortcuts";
import { ShortcutsHelpDialog } from "@/components/layout/shortcuts-help-dialog";

const APP_DIR = path.resolve(process.cwd(), "src/app");

describe("keyboard shortcuts helpers", () => {
  it("detects editable targets cleanly", () => {
    expect(isEditableTarget({ tagName: "input" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "TEXTAREA" } as unknown as EventTarget)).toBe(true);
    expect(isEditableTarget({ tagName: "select" } as unknown as EventTarget)).toBe(true);
    expect(
      isEditableTarget({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget)
    ).toBe(true);
    expect(isEditableTarget({ tagName: "BUTTON" } as unknown as EventTarget)).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });

  it("opens shortcuts help on ? only outside editable fields and without modifiers", () => {
    const nonEditable = { tagName: "BODY" } as unknown as EventTarget;
    const input = { tagName: "INPUT" } as unknown as EventTarget;

    expect(shouldOpenShortcutsHelp({ key: "?", target: nonEditable })).toBe(true);
    expect(shouldOpenShortcutsHelp({ key: "?", ctrlKey: true, target: nonEditable })).toBe(
      false
    );
    expect(shouldOpenShortcutsHelp({ key: "?", metaKey: true, target: nonEditable })).toBe(
      false
    );
    expect(shouldOpenShortcutsHelp({ key: "?", altKey: true, target: nonEditable })).toBe(
      false
    );
    expect(shouldOpenShortcutsHelp({ key: "?", target: input })).toBe(false);
    expect(shouldOpenShortcutsHelp({ key: "/", target: nonEditable })).toBe(false);
  });

  it("resolves go-to chord keys to valid existing routes", () => {
    expect(resolveGoChordRoute("h")).toBe("/");
    expect(resolveGoChordRoute("H")).toBe("/");
    expect(resolveGoChordRoute("a")).toBe("/anime");
    expect(resolveGoChordRoute("m")).toBe("/museum");
    expect(resolveGoChordRoute("t")).toBe("/timeline");
    expect(resolveGoChordRoute("s")).toBe("/studios");
    expect(resolveGoChordRoute("c")).toBe("/creators");
    expect(resolveGoChordRoute("z")).toBeNull();

    for (const route of Object.values(GO_CHORD_ROUTES)) {
      const rel = route === "/" ? "page.tsx" : path.join(route.slice(1), "page.tsx");
      expect(fs.existsSync(path.join(APP_DIR, rel))).toBe(true);
    }
  });

  it("lists ⌘K, /, ?, and g h in SHORTCUT_GROUPS", () => {
    const items = SHORTCUT_GROUPS.flatMap((g) => g.items);
    expect(items.some((i) => i.keys.join("") === "⌘K")).toBe(true);
    expect(items.some((i) => i.keys.join("") === "/")).toBe(true);
    expect(items.some((i) => i.keys.join("") === "?")).toBe(true);
    expect(items.some((i) => i.keys.join(" ") === "g h")).toBe(true);
  });
});

describe("ShortcutsHelpDialog", () => {
  it("renders nothing when closed", () => {
    const html = renderToStaticMarkup(
      createElement(ShortcutsHelpDialog, {
        open: false,
        onOpenChange: vi.fn(),
      })
    );
    expect(html).toBe("");
  });

  it("renders an accessible dialog listing shortcuts and command palette trigger when open", () => {
    const html = renderToStaticMarkup(
      createElement(ShortcutsHelpDialog, {
        open: true,
        onOpenChange: vi.fn(),
        onOpenCommandPalette: vi.fn(),
      })
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain("KEYBOARD SHORTCUTS");
    expect(html).toContain("Open search &amp; command palette");
    expect(html).toContain("Go to Home");
    expect(html).toContain("Open command palette");
  });
});
