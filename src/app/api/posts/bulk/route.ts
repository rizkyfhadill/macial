import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { notifications, posts } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const platform = z.enum(["facebook", "instagram", "x", "threads", "pinterest", "tiktok", "linkedin", "youtube"]);
const rowSchema = z.object({
  caption: z.string().trim().min(1).max(10000),
  platforms: z.array(platform).min(1),
  scheduledAt: z.string().datetime().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
});
const schema = z.object({ rows: z.array(rowSchema).min(1) });

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser(); const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const now = new Date();
    const values = parsed.data.rows.map((row) => {
      const scheduledAt = row.scheduledAt ? new Date(row.scheduledAt) : null;
      return { userId: user.id, caption: row.caption, platforms: row.platforms, tags: row.tags, mediaUrls: [], mediaType: "none" as const, scheduledAt, status: scheduledAt && scheduledAt > now ? "scheduled" as const : "queued" as const };
    });
    const created = await db.transaction(async (tx) => tx.insert(posts).values(values).returning({ id: posts.id }));
    await db.insert(notifications).values({ userId: user.id, type: "success", title: "Bulk queue created", message: `${created.length} posts were added to your queue.` });
    return Response.json({ ok: true, count: created.length }, { status: 201 });
  } catch (error) { return Response.json({ error: error instanceof Error && error.message === "Unauthorized" ? "Unauthorized" : "Unable to queue posts" }, { status: 500 }); }
}
