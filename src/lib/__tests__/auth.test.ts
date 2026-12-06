import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";

const testSecret = vi.hoisted(() => {
  const value = process.env.AUTH_SECRET || "test-auth-secret-for-vitest";
  process.env.AUTH_SECRET = value;
  return new TextEncoder().encode(value);
});

vi.mock("server-only", () => ({}));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
  };
});

const mockCookieStore = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => mockCookieStore),
}));

const mockPrisma = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
  },
}));

const mockIsDatabaseConnectionError = vi.hoisted(() => vi.fn(() => false));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
  isDatabaseConnectionError: mockIsDatabaseConnectionError,
}));

import {
  PUBLIC_USER_FIELDS,
  canManage,
  canReview,
  clearSessionCookie,
  createSessionToken,
  getSessionUser,
  hashPassword,
  requireRole,
  requireUser,
  setSessionCookie,
  verifyPassword,
  verifySessionToken,
  type SessionUser,
} from "@/lib/auth";

const sampleUser: SessionUser = {
  id: "user_123",
  email: "curator@animearchive.example",
  username: "curator",
  role: "EDITOR",
  name: "Archive Curator",
};

describe("auth helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsDatabaseConnectionError.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("JWT session tokens", () => {
    it("round-trips a valid session user", async () => {
      const token = await createSessionToken(sampleUser);
      expect(token.split(".")).toHaveLength(3);

      const verified = await verifySessionToken(token);
      expect(verified).toEqual(sampleUser);
    });

    it("normalizes missing name to null on round-trip", async () => {
      const token = await createSessionToken({
        id: "user_456",
        email: "member@animearchive.example",
        username: "member",
        role: "USER",
      });

      const verified = await verifySessionToken(token);
      expect(verified).toEqual({
        id: "user_456",
        email: "member@animearchive.example",
        username: "member",
        role: "USER",
        name: null,
      });
    });

    it("rejects a tampered token", async () => {
      const token = await createSessionToken(sampleUser);
      const [header, payload, signature] = token.split(".");
      const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      decoded.role = "ADMIN";
      const tamperedPayload = Buffer.from(JSON.stringify(decoded)).toString("base64url");
      const tampered = `${header}.${tamperedPayload}.${signature}`;

      await expect(verifySessionToken(tampered)).resolves.toBeNull();
      await expect(verifySessionToken("not.a.jwt")).resolves.toBeNull();
    });

    it("rejects an expired token", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

      const token = await createSessionToken(sampleUser);
      expect(await verifySessionToken(token)).toEqual(sampleUser);

      // Session tokens expire after 30 days.
      vi.setSystemTime(new Date("2026-02-01T00:00:00.000Z"));
      await expect(verifySessionToken(token)).resolves.toBeNull();
    });

    it("rejects tokens with wrong issuer or incomplete claims", async () => {
      const wrongIssuer = await new SignJWT({ ...sampleUser })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("1d")
        .setIssuer("other-app")
        .sign(testSecret);

      await expect(verifySessionToken(wrongIssuer)).resolves.toBeNull();

      const missingRole = await new SignJWT({
        id: sampleUser.id,
        email: sampleUser.email,
        username: sampleUser.username,
      })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("1d")
        .setIssuer("anime-archive")
        .sign(testSecret);

      await expect(verifySessionToken(missingRole)).resolves.toBeNull();
    });
  });

  describe("password hashing", () => {
    it("hashes a password and verifies matching vs non-matching candidates", async () => {
      const hash = await hashPassword("correct-horse-battery-staple");

      expect(hash).not.toBe("correct-horse-battery-staple");
      expect(hash).toMatch(/^\$2[aby]\$12\$/);
      await expect(verifyPassword("correct-horse-battery-staple", hash)).resolves.toBe(true);
      await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
    }, 15_000);
  });

  describe("session cookies and guards", () => {
    it("sets an HttpOnly session cookie with a verifiable token", async () => {
      await setSessionCookie(sampleUser);

      expect(mockCookieStore.set).toHaveBeenCalledTimes(1);
      const [cookieName, token, options] = mockCookieStore.set.mock.calls[0];
      expect(cookieName).toBe("aa_session");
      expect(options).toEqual({
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
      await expect(verifySessionToken(token)).resolves.toEqual(sampleUser);
    });

    it("clears the session cookie", async () => {
      await clearSessionCookie();
      expect(mockCookieStore.delete).toHaveBeenCalledWith("aa_session");
    });

    it("returns null from getSessionUser when cookie is missing or token is invalid", async () => {
      mockCookieStore.get.mockReturnValue(undefined);
      await expect(getSessionUser()).resolves.toBeNull();

      mockCookieStore.get.mockReturnValue({ value: "tampered.token.value" });
      await expect(getSessionUser()).resolves.toBeNull();
      expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
    });

    it("loads the current user from prisma when the session cookie is valid", async () => {
      const token = await createSessionToken(sampleUser);
      mockCookieStore.get.mockReturnValue({ value: token });
      mockPrisma.user.findUnique.mockResolvedValue(sampleUser);

      await expect(getSessionUser()).resolves.toEqual(sampleUser);
      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: sampleUser.id },
        select: PUBLIC_USER_FIELDS,
      });
    });

    it("returns null when PostgreSQL is unavailable during session verification", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const token = await createSessionToken(sampleUser);
      mockCookieStore.get.mockReturnValue({ value: token });
      mockPrisma.user.findUnique.mockRejectedValue(new Error("connect ECONNREFUSED"));
      mockIsDatabaseConnectionError.mockReturnValue(true);

      await expect(getSessionUser()).resolves.toBeNull();
      expect(warnSpy).toHaveBeenCalledTimes(1);
      warnSpy.mockRestore();
    });

    it("enforces requireUser, requireRole, canReview, and canManage", async () => {
      mockCookieStore.get.mockReturnValue(undefined);
      await expect(requireUser()).rejects.toThrow("UNAUTHORIZED");

      const token = await createSessionToken(sampleUser);
      mockCookieStore.get.mockReturnValue({ value: token });
      mockPrisma.user.findUnique.mockResolvedValue(sampleUser);

      await expect(requireUser()).resolves.toEqual(sampleUser);
      await expect(requireRole("EDITOR", "ADMIN")).resolves.toEqual(sampleUser);
      await expect(requireRole("ADMIN")).rejects.toThrow("FORBIDDEN");

      expect(canReview("ADMIN")).toBe(true);
      expect(canReview("EDITOR")).toBe(true);
      expect(canReview("CONTRIBUTOR")).toBe(false);
      expect(canReview("USER")).toBe(false);

      expect(canManage("ADMIN")).toBe(true);
      expect(canManage("EDITOR")).toBe(false);
    });
  });
});
