import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ADMIN_SESSION_COOKIE, hasAdminSession } from "@/lib/admin-auth";

export async function adminPageAccess(panel: string) {
  const configured = process.env.ADMIN_PANEL_PATH;
  if (panel !== configured || !/^uit-office-[a-f0-9]{24}$/.test(panel)) notFound();

  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  return {
    dashboard: `/${panel}`,
    signIn: `/${panel}/sign-in`,
    authenticated: await hasAdminSession(token).catch(() => false),
  };
}
