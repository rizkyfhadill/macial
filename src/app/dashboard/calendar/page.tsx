import { and, asc, eq, isNotNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { CalendarView } from "@/components/dashboard/calendar-view";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const scheduled = await db.query.posts.findMany({
    where: and(eq(posts.userId, user.id), isNotNull(posts.scheduledAt)),
    orderBy: asc(posts.scheduledAt),
  });
  return <CalendarView posts={scheduled.map((post) => ({ ...post, scheduledAt: post.scheduledAt!.toISOString() }))} />;
}
