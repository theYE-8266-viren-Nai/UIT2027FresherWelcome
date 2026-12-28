import { redirect } from "next/navigation";
import AdminDashboard from "./dashboard";
import { adminPageAccess } from "./access";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminPage({ params }: { params: Promise<{ panel: string }> }) {
  const { panel } = await params;
  const access = await adminPageAccess(panel);
  if (!access.authenticated) redirect(access.signIn);
  return <AdminDashboard signInPath={access.signIn} />;
}
