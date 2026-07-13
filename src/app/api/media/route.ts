import { NextRequest } from "next/server";
import { and, count, desc, eq, ilike, sum } from "drizzle-orm";
import { db } from "@/db";
import { media, notifications } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";
import { buildPagination, DASHBOARD_PAGE_SIZE, parseDashboardPage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser();
    const params = req.nextUrl.searchParams;
    const requestedPage = parseDashboardPage(params.get("page"));
    const search = params.get("q")?.trim().slice(0, 100) ?? "";
    const folder = params.get("folder")?.trim().slice(0, 100) ?? "";
    const where = and(
      eq(media.userId, user.id),
      folder && folder !== "All" ? eq(media.folder, folder) : undefined,
      search ? ilike(media.name, `%${search}%`) : undefined
    );

    const [[{ total }], folderRows, [{ storageBytes }]] = await Promise.all([
      db.select({ total: count() }).from(media).where(where),
      db.select({ folder: media.folder }).from(media).where(eq(media.userId, user.id)),
      db.select({ storageBytes: sum(media.size) }).from(media).where(eq(media.userId, user.id)),
    ]);
    const pagination = buildPagination(Number(total), requestedPage);
    const pageItems = await db.query.media.findMany({
      where,
      orderBy: desc(media.createdAt),
      limit: DASHBOARD_PAGE_SIZE,
      offset: (pagination.page - 1) * DASHBOARD_PAGE_SIZE,
    });

    return Response.json(
      {
        media: pageItems,
        folders: Array.from(new Set(folderRows.map((row) => row.folder || "root"))).sort(),
        allTotal: folderRows.length,
        storageBytes: Number(storageBytes ?? 0),
        pagination,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser();
    const form = await req.formData();
    const file = form.get("file");
    const folderValue = form.get("folder");
    if (!(file instanceof File)) return Response.json({ error: "Choose a media file first" }, { status: 400 });
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) return Response.json({ error: "Only image and video files are supported" }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
    const [item] = await db.insert(media).values({
      userId: user.id,
      name: file.name.slice(0, 255),
      type: file.type.startsWith("video/") ? "video" : "image",
      size: file.size,
      url: dataUrl,
      folder: typeof folderValue === "string" && folderValue.trim() ? folderValue.trim().slice(0, 100) : "root",
    }).returning();
    await db.insert(notifications).values({ userId: user.id, type: "success", title: "Media uploaded", message: file.name.slice(0, 90) });
    return Response.json({ media: item }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error && error.message === "Unauthorized" ? "Unauthorized" : "Unable to upload media" }, { status: 500 });
  }
}
