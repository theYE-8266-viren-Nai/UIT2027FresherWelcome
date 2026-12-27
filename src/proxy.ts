import { NextRequest, NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-auth";
import { refreshSupabaseSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path === "/admin" || path.startsWith("/admin/")) {
    const signIn = path === "/admin/sign-in";
    const authenticated = await hasAdminSession(request).catch(() => false);
    if (signIn === authenticated) {
      const response = NextResponse.redirect(new URL(authenticated ? "/admin" : "/admin/sign-in", request.url));
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
  }

  return refreshSupabaseSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
