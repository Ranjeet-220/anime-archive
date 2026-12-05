import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import pkg from "../../../../package.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Health check endpoint verifying database connectivity and runtime metadata.
 */
export async function GET() {
  let healthy = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    healthy = false;
    console.error("[api/health] Database ping failed:", error);
  }

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      database: healthy ? "connected" : "disconnected",
      version: pkg.version,
      uptime: Math.floor(process.uptime()),
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
