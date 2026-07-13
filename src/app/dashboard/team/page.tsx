import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// Legacy team URL: user administration now lives in the admin-only Users area.
export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?reason=session-expired");
  redirect(user.role === "admin" ? "/dashboard/users" : "/dashboard");
}
