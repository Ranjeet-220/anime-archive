import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { invalidateCacheTags } from "@/lib/cache";
import { checkRateLimit } from "@/lib/rate-limit";
import type { Prisma } from "@/generated/prisma/client";

async function updateAnimeRating<T>(
  animeId: string,
  mutate: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return prisma.$transaction(async (tx) => {
    // Serialize votes for the same anime before recalculating its public score.
    const [anime] = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Anime" WHERE id = ${animeId} FOR UPDATE
    `;
    if (!anime) return null;

    const result = await mutate(tx);
    const aggregate = await tx.rating.aggregate({
      where: { animeId },
      _avg: { score: true },
      _count: { score: true },
    });
    await tx.anime.update({
      where: { id: animeId },
      data: {
        averageRating: Math.round((aggregate._avg.score ?? 0) * 10) / 10,
        ratingCount: aggregate._count.score,
      },
    });
    return result;
  });
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const animeId = req.nextUrl.searchParams.get("animeId") ?? "";
    if (!animeId) {
      return NextResponse.json({ error: "animeId is required." }, { status: 400 });
    }
    const rating = await prisma.rating.findUnique({
      where: { userId_animeId: { userId: user.id, animeId } },
    });
    return NextResponse.json({ rating });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    console.error("[user/rating]", err);
    return NextResponse.json({ error: "Failed to load rating." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();
    const body = await req.json().catch(() => null);
    const animeId = typeof body?.animeId === "string" ? body.animeId : "";
    const score = Number(body?.score);
    const comment = typeof body?.comment === "string" ? body.comment.trim().slice(0, 1000) : undefined;

    if (!animeId) {
      return NextResponse.json({ error: "animeId is required." }, { status: 400 });
    }
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      return NextResponse.json({ error: "Score must be an integer between 1 and 10." }, { status: 400 });
    }
    if (checkRateLimit(`anime-rating:${user.id}`, 20, 60_000).limited) {
      return NextResponse.json({ error: "Too many rating changes. Try again in a minute." }, { status: 429 });
    }
    const rating = await updateAnimeRating(animeId, (tx) =>
      tx.rating.upsert({
        where: { userId_animeId: { userId: user.id, animeId } },
        update: { score, comment },
        create: { userId: user.id, animeId, score, comment },
      }),
    );
    if (!rating) return NextResponse.json({ error: "Anime not found." }, { status: 404 });

    invalidateCacheTags(["anime", "home"]);
    return NextResponse.json({ rating });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    console.error("[user/rating]", err);
    return NextResponse.json({ error: "Failed to save rating." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireUser();
    const animeId = req.nextUrl.searchParams.get("animeId") ?? "";
    if (!animeId) {
      return NextResponse.json({ error: "animeId is required." }, { status: 400 });
    }

    if (checkRateLimit(`anime-rating:${user.id}`, 20, 60_000).limited) {
      return NextResponse.json({ error: "Too many rating changes. Try again in a minute." }, { status: 429 });
    }
    const result = await updateAnimeRating(animeId, (tx) =>
      tx.rating.deleteMany({ where: { userId: user.id, animeId } }),
    );
    if (!result) return NextResponse.json({ error: "Anime not found." }, { status: 404 });
    invalidateCacheTags(["anime", "home"]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    console.error("[user/rating]", err);
    return NextResponse.json({ error: "Failed to delete rating." }, { status: 500 });
  }
}

export const runtime = "nodejs";
