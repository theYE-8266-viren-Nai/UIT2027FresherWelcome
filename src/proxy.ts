import { NextRequest, NextResponse } from "next/server";
import { refreshSupabaseSession } from "@/utils/supabase/middleware";

function validAdminHeader(header: string | null) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword || !header?.startsWith("Basic ")) return false;

  try {
    const decoded = atob(header.slice(6));
    const separator = decoded.indexOf(":");
    return separator >= 0 && decoded.slice(0, separator) === expectedUser && decoded.slice(separator + 1) === expectedPassword;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const response = await refreshSupabaseSession(request);
  if (!request.nextUrl.pathname.startsWith("/admin") && !request.nextUrl.pathname.startsWith("/api/admin")) return response;
  if (validAdminHeader(request.headers.get("authorization"))) return response;

  if (request.nextUrl.pathname.startsWith("/api/admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return new NextResponse("Admin authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="UIT Fresher Selection Admin"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
