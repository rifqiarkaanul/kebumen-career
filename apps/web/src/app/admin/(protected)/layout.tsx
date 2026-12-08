import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { DashboardShell } from "@/components/admin/DashboardShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <DashboardShell adminEmail={session.email} adminRole={session.role}>
      {children}
    </DashboardShell>
  );
}
