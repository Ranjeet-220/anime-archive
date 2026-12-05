import { beforeEach, describe, expect, it, vi } from "vitest";
import pkg from "../../../package.json";

const mockPrisma = vi.hoisted(() => ({
  $queryRaw: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 with status, database, version, and uptime when DB ping succeeds", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ "?column?": 1 }]);

    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");

    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.database).toBe("connected");
    expect(body.version).toBe(pkg.version);
    expect(typeof body.uptime).toBe("number");
    expect(body.uptime).toBeGreaterThanOrEqual(0);
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it("returns 503 when the DB ping fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockPrisma.$queryRaw.mockRejectedValue(new Error("connect ECONNREFUSED"));

    const res = await GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("Cache-Control")).toBe("no-store");

    const body = await res.json();
    expect(body.status).toBe("degraded");
    expect(body.database).toBe("disconnected");
    expect(body.version).toBe(pkg.version);
    expect(typeof body.uptime).toBe("number");
    expect(body.uptime).toBeGreaterThanOrEqual(0);
    expect(errorSpy).toHaveBeenCalledTimes(1);

    errorSpy.mockRestore();
  });
});
