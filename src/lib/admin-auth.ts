import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const ADMIN_SESSION_COOKIE = "uit_admin_session";
export const ADMIN_SESSION_AGE = 4 * 60 * 60;
export const LOGIN_WINDOW_SECONDS = 5 * 60;

export function validAdminCredentials(username: unknown, password: unknown) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword || typeof username !== "string" || typeof password !== "string") return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  const userMatches = timingSafeEqual(digest(username), digest(expectedUser));
  const passwordMatches = timingSafeEqual(digest(password), digest(expectedPassword));
  return userMatches && passwordMatches;
}

function tokenHash(token: string | undefined) {
  const { ADMIN_SESSION_SECRET: secret, ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env;
  if (!token || !/^[a-f0-9]{64}$/.test(token) || !secret || !/^[a-f0-9]{64}$/i.test(secret) || !username || !password) return null;
  return createHmac("sha256", Buffer.from(secret, "hex"))
    .update(JSON.stringify(["uit-admin-session-v2", username, password, token]))
    .digest("hex");
}

export async function createAdminSession() {
  const token = randomBytes(32).toString("hex");
  const hash = tokenHash(token);
  if (!hash) return null;
  await prisma.$transaction([
    prisma.$executeRaw`DELETE FROM "uit_fresher_admin_sessions" WHERE "expires_at" <= now()`,
    prisma.$executeRaw`
      INSERT INTO "uit_fresher_admin_sessions" ("token_hash", "expires_at")
      VALUES (${hash}, now() + ${ADMIN_SESSION_AGE} * interval '1 second')
    `,
  ]);
  return token;
}

export async function hasAdminSession(token: string | undefined) {
  const hash = tokenHash(token);
  if (!hash) return false;
  const rows = await prisma.$queryRaw<{ active: boolean }[]>`
    SELECT EXISTS (
      SELECT 1 FROM "uit_fresher_admin_sessions" WHERE "token_hash" = ${hash} AND "expires_at" > now()
    ) AS active
  `;
  return rows[0]?.active === true;
}

export async function revokeAdminSession(request: NextRequest) {
  const hash = tokenHash(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (hash) await prisma.$executeRaw`DELETE FROM "uit_fresher_admin_sessions" WHERE "token_hash" = ${hash}`;
}

export async function allowAdminLoginAttempt() {
  // The database enforces one account-wide limit across all app instances.
  const rows = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "uit_fresher_admin_login_limit" AS bucket ("id", "window_until", "attempts")
    VALUES (1, now() + ${LOGIN_WINDOW_SECONDS} * interval '1 second', 1)
    ON CONFLICT ("id") DO UPDATE SET
      "attempts" = CASE WHEN bucket."window_until" <= now() THEN 1 ELSE bucket."attempts" + 1 END,
      "window_until" = CASE WHEN bucket."window_until" <= now() THEN EXCLUDED."window_until" ELSE bucket."window_until" END
    WHERE bucket."window_until" <= now() OR bucket."attempts" < 10
    RETURNING "attempts"
  `;
  return rows.length > 0;
}

export async function denyAdminApi(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    if (!await hasAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
    }
  } catch {
    return NextResponse.json({ error: "Admin access is temporarily unavailable." }, { status: 503, headers });
  }
  if (["GET", "HEAD"].includes(request.method) || isSameOrigin(request)) return null;
  return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
}

export function isSameOrigin(request: NextRequest) {
  return request.headers.get("origin") === request.nextUrl.origin
    || request.headers.get("sec-fetch-site") === "same-origin";
}
