import { redirect } from "next/navigation";
import { getCurrentUser, publicUser } from "@/lib/auth";
import { ProfileEditor } from "@/components/dashboard/profile-editor";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?reason=session-expired");
  return <ProfileEditor user={publicUser(user)} />;
}
