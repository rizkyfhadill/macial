import { db } from "@/db";
import { posts, socialAccounts, notifications } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardHome } from "@/components/dashboard/home";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [userPosts, accounts, notifs, stats] = await Promise.all([
    db.query.posts.findMany({
      where: eq(posts.userId, user.id),
      orderBy: desc(posts.createdAt),
      limit: 5,
    }),
    db.query.socialAccounts.findMany({
      where: eq(socialAccounts.userId, user.id),
    }),
    db.query.notifications.findMany({
      where: eq(notifications.userId, user.id),
      orderBy: desc(notifications.createdAt),
      limit: 5,
    }),
    db
      .select({
        total: sql<number>`count(*)`,
        scheduled: sql<number>`count(*) filter (where ${posts.status} = 'scheduled')`,
        published: sql<number>`count(*) filter (where ${posts.status} = 'published')`,
        failed: sql<number>`count(*) filter (where ${posts.status} = 'failed')`,
      })
      .from(posts)
      .where(eq(posts.userId, user.id)),
  ]);

  return (
    <DashboardHome
      userName={user.name}
      posts={userPosts}
      accounts={accounts}
      notifications={notifs}
      stats={stats[0]}
    />
  );
}
