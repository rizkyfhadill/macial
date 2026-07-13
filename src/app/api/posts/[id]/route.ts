import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { notifications, posts } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  caption: z.string().trim().min(1).max(10000).optional(),
  scheduledAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid schedule time").nullable().optional(),
  status: z.enum(["draft", "scheduled", "published", "failed", "queued"]).optional(),
});

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser(); const { id } = await context.params;
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const data = parsed.data;
    const scheduledAt = data.scheduledAt === undefined ? undefined : data.scheduledAt ? new Date(data.scheduledAt) : null;
    if (data.status === "scheduled" && (!scheduledAt || scheduledAt <= new Date())) return Response.json({ error: "Choose a future schedule time" }, { status: 400 });
    const [post] = await db.update(posts).set({ ...data, scheduledAt, publishedAt: data.status === "published" ? new Date() : undefined, updatedAt: new Date() }).where(and(eq(posts.id, id), eq(posts.userId, user.id))).returning();
    if (!post) return Response.json({ error: "Post not found" }, { status: 404 });
    if (data.scheduledAt) await db.insert(notifications).values({ userId: user.id, type: "info", title: "Schedule updated", message: post.caption.slice(0, 90) });
    return Response.json({ post });
  } catch { return Response.json({ error: "Unauthorized" }, { status: 401 }); }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser(); const { id } = await context.params;
    const [post] = await db.delete(posts).where(and(eq(posts.id, id), eq(posts.userId, user.id))).returning();
    if (!post) return Response.json({ error: "Post not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Unauthorized" }, { status: 401 }); }
}
