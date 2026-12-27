import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_AGE, ADMIN_SESSION_COOKIE, LOGIN_WINDOW_SECONDS, allowAdminLoginAttempt, createAdminSession, isSameOrigin, revokeAdminSession, validAdminCredentials } from "@/lib/admin-auth";

const headers = { "Cache-Control": "private, no-store" };

function sessionResponse(request: NextRequest, token: string, maxAge: number) {
  const response = new NextResponse(null, { status: 204, headers });
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || request.nextUrl.protocol === "https:",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
  return response;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });

  try {
    if (!await allowAdminLoginAttempt()) {
      return NextResponse.json({ error: "Too many sign-in attempts. Try again in a few minutes." }, {
        status: 429,
        headers: { ...headers, "Retry-After": String(LOGIN_WINDOW_SECONDS) },
      });
    }

    const credentials = await request.json().catch(() => null);
    if (!validAdminCredentials(credentials?.username, credentials?.password)) {
      return NextResponse.json({ error: "The username or password is incorrect." }, { status: 401, headers });
    }

    const token = await createAdminSession();
    if (token) return sessionResponse(request, token, ADMIN_SESSION_AGE);
  } catch {
    return NextResponse.json({ error: "Admin sign-in is temporarily unavailable." }, { status: 503, headers });
  }
  return NextResponse.json({ error: "Admin sign-in is not configured on this server." }, { status: 503, headers });
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
  try {
    await revokeAdminSession(request);
    return sessionResponse(request, "", 0);
  } catch {
    return NextResponse.json({ error: "Could not sign out. Please try again." }, { status: 503, headers });
  }
}
