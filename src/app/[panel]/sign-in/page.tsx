import { redirect } from "next/navigation";
import { adminPageAccess } from "../access";
import AdminSignIn from "./form";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminSignInPage({ params }: { params: Promise<{ panel: string }> }) {
  const { panel } = await params;
  const access = await adminPageAccess(panel);
  if (access.authenticated) redirect(access.dashboard);
  return <AdminSignIn dashboardPath={access.dashboard} />;
}
