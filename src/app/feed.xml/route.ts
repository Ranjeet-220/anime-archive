import { getRecentUpdatedAnime } from "@/lib/data";
import { RSS_FEED_LIMIT, buildRssFeedXml } from "@/lib/rss";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Serve an RSS 2.0 feed of the 50 most recently updated anime entries. */
export async function GET() {
  try {
    const items = await getRecentUpdatedAnime(RSS_FEED_LIMIT);
    const xml = buildRssFeedXml(items);

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    });
  } catch (error) {
    console.error("[feed.xml] Failed to generate RSS feed:", error);
    return new Response(buildRssFeedXml([]), {
      status: 503,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}
