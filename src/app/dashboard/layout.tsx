import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardSidebar, DashboardTopbar } from "@/components/dashboard/sidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?reason=session-expired");

  return (
    <div className="min-h-screen bg-gray-50/40">
      <DashboardSidebar role={user.role as "admin" | "user"} />
      <div className="lg:pl-64">
        <DashboardTopbar user={{ name: user.name, username: user.username, email: user.email, avatarUrl: user.avatarUrl }} />
        <main className="px-3 py-4 pb-8 sm:px-6 sm:py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
