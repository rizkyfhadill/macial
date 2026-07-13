import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { UserManager } from "@/components/dashboard/user-manager";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?reason=session-expired");
  if (user.role !== "admin") redirect("/dashboard");
  return <UserManager currentUserId={user.id} />;
}
