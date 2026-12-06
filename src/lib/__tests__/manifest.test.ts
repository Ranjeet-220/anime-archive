import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const APP_DIR = path.resolve(process.cwd(), "src/app");

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe("web app manifest", () => {
  it("provides install metadata, theme colors, and standalone display", () => {
    const data = manifest();

    expect(data.name).toBe("Anime Archive");
    expect(data.short_name).toBe("Anime Archive");
    expect(data.description).toBeTruthy();
    expect(data.start_url).toBe("/");
    expect(data.scope).toBe("/");
    expect(data.display).toBe("standalone");
    expect(data.theme_color).toBe("#0a0a0c");
    expect(data.background_color).toBe("#050607");
    expect(data.categories).toEqual(["entertainment", "education", "reference"]);
  });

  it("includes 192x192 and 512x512 icons for both any and maskable purposes with matching PNG files", () => {
    const data = manifest();
    const icons = data.icons ?? [];

    const required = [
      { sizes: "192x192", purpose: "any" },
      { sizes: "512x512", purpose: "any" },
      { sizes: "192x192", purpose: "maskable" },
      { sizes: "512x512", purpose: "maskable" },
    ];

    for (const req of required) {
      const icon = icons.find(
        (entry) => entry.sizes === req.sizes && entry.purpose === req.purpose
      );
      expect(icon).toBeDefined();
      expect(icon?.type).toBe("image/png");

      const filePath = path.join(PUBLIC_DIR, icon!.src.replace(/^\/+/, ""));
      expect(fs.existsSync(filePath)).toBe(true);

      const [expectedW, expectedH] = req.sizes.split("x").map(Number);
      expect(readPngDimensions(filePath)).toEqual({
        width: expectedW,
        height: expectedH,
      });
    }

    const appleIconPath = path.join(PUBLIC_DIR, "icons/apple-touch-icon.png");
    expect(fs.existsSync(appleIconPath)).toBe(true);
    expect(readPngDimensions(appleIconPath)).toEqual({ width: 180, height: 180 });
  });

  it("defines app shortcuts pointing to existing routes and icons", () => {
    const data = manifest();
    const shortcuts = data.shortcuts ?? [];

    expect(shortcuts.length).toBeGreaterThanOrEqual(3);
    for (const shortcut of shortcuts) {
      const routeSegment = shortcut.url.replace(/^\/+/, "");
      const pageFile = path.join(APP_DIR, routeSegment, "page.tsx");
      expect(fs.existsSync(pageFile)).toBe(true);

      for (const icon of shortcut.icons ?? []) {
        const iconPath = path.join(PUBLIC_DIR, icon.src.replace(/^\/+/, ""));
        expect(fs.existsSync(iconPath)).toBe(true);
      }
    }
  });
});
