import { NextRequest } from "next/server";
import { asc, count, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hasTrustedOrigin, publicUser, requireAdmin } from "@/lib/auth";
import { buildPagination, DASHBOARD_PAGE_SIZE, parseDashboardPage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const search = req.nextUrl.searchParams.get("q")?.trim().slice(0, 100) ?? "";
    const requestedPage = parseDashboardPage(req.nextUrl.searchParams.get("page"));
    const where = search
      ? or(
          ilike(users.name, `%${search}%`),
          ilike(users.username, `%${search}%`),
          ilike(users.email, `%${search}%`),
          ilike(users.role, `%${search}%`)
        )
      : undefined;
    const [[{ total }], [{ allTotal }], [{ adminTotal }]] = await Promise.all([
      db.select({ total: count() }).from(users).where(where),
      db.select({ allTotal: count() }).from(users),
      db.select({ adminTotal: count() }).from(users).where(ilike(users.role, "admin")),
    ]);
    const pagination = buildPagination(Number(total), requestedPage);
    const pageUsers = await db.query.users.findMany({
      where,
      orderBy: asc(users.createdAt),
      limit: DASHBOARD_PAGE_SIZE,
      offset: (pagination.page - 1) * DASHBOARD_PAGE_SIZE,
    });
    return Response.json(
      {
        users: pageUsers.map((user) => ({ ...publicUser(user), createdAt: user.createdAt })),
        pagination,
        allTotal: Number(allTotal),
        adminTotal: Number(adminTotal),
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    return Response.json(
      { error: error instanceof Error && error.message === "Forbidden" ? "Forbidden" : "Unauthorized" },
      { status: error instanceof Error && error.message === "Forbidden" ? 403 : 401 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  return Response.json({ error: "Create users through registration or OAuth" }, { status: 405 });
}
