import { NextRequest, NextResponse } from "next/server";
import { getAnimeSlugs } from "@/lib/data";
import {
  buildRandomAnimeRedirectPath,
  pickRandomSlug,
} from "@/lib/random-anime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Redirect to a random anime detail page, falling back to /anime if unavailable. */
export async function GET(request: NextRequest) {
  let targetPath = "/anime";

  try {
    const slugs = await getAnimeSlugs();
    const chosen = pickRandomSlug(slugs);
    targetPath = buildRandomAnimeRedirectPath(chosen);
  } catch (error) {
    console.error("[anime/random] Failed to select random anime:", error);
  }

  return NextResponse.redirect(new URL(targetPath, request.url), {
    status: 307,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
