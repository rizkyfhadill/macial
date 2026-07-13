import { NextRequest } from "next/server";
import { and, count, desc, eq, ilike } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { notifications, posts } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";
import { buildPagination, DASHBOARD_PAGE_SIZE, parseDashboardPage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const platformSchema = z.enum(["facebook", "instagram", "x", "threads", "pinterest", "tiktok", "linkedin", "youtube"]);
const postStatuses = ["draft", "scheduled", "published", "failed", "queued"] as const;
const postSchema = z.object({
  caption: z.string().trim().min(1, "Caption is required").max(10000),
  platforms: z.array(platformSchema).max(8).default([]),
  mediaUrls: z.array(z.string().max(3_000_000)).max(10).default([]),
  mediaType: z.enum(["image", "video", "carousel", "none"]).default("none"),
  scheduledAt: z.string().refine((value) => !Number.isNaN(Date.parse(value)), "Invalid schedule time").nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  status: z.enum(["draft", "scheduled", "published", "queued"]).default("draft"),
});

export async function POST(req: NextRequest) {
  try {
    if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
    const user = await requireUser();
    const parsed = postSchema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const data = parsed.data;
    const scheduledAt = data.scheduledAt ? new Date(data.scheduledAt) : null;
    if (data.status !== "draft" && data.platforms.length === 0) return Response.json({ error: "Select at least one platform" }, { status: 400 });
    if (data.status === "scheduled" && (!scheduledAt || scheduledAt <= new Date())) return Response.json({ error: "Choose a future time to schedule this post" }, { status: 400 });

    const [post] = await db.insert(posts).values({
      userId: user.id,
      caption: data.caption,
      platforms: data.platforms,
      mediaUrls: data.mediaUrls,
      mediaType: data.mediaType,
      scheduledAt,
      tags: data.tags,
      status: data.status,
      publishedAt: data.status === "published" ? new Date() : null,
    }).returning();
    await db.insert(notifications).values({
      userId: user.id,
      type: "success",
      title: data.status === "scheduled" ? "Post scheduled" : data.status === "published" ? "Post published" : "Draft saved",
      message: data.caption.slice(0, 90),
    });
    return Response.json({ ok: true, post }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error && error.message === "Unauthorized" ? "Unauthorized" : "Unable to save post" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const params = req.nextUrl.searchParams;
    const requestedPage = parseDashboardPage(params.get("page"));
    const status = params.get("status");
    const search = params.get("q")?.trim().slice(0, 100) ?? "";
    const validStatus = postStatuses.includes(status as (typeof postStatuses)[number])
      ? (status as (typeof postStatuses)[number])
      : null;
    const where = and(
      eq(posts.userId, user.id),
      validStatus ? eq(posts.status, validStatus) : undefined,
      search ? ilike(posts.caption, `%${search}%`) : undefined
    );

    const [{ total }] = await db.select({ total: count() }).from(posts).where(where);
    const pagination = buildPagination(Number(total), requestedPage);
    const items = await db.query.posts.findMany({
      where,
      orderBy: desc(posts.createdAt),
      limit: DASHBOARD_PAGE_SIZE,
      offset: (pagination.page - 1) * DASHBOARD_PAGE_SIZE,
    });

    return Response.json(
      { posts: items, pagination },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}
