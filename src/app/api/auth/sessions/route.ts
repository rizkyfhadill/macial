import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { getCurrentSession, hasTrustedOrigin, revokeUserSessions } from "@/lib/auth";
import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const current = await getCurrentSession();
  if (!current) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const active = await db.query.sessions.findMany({ where: eq(sessions.userId, current.user.id), orderBy: desc(sessions.lastSeenAt) });
  return Response.json({ sessions: active.map((session) => ({ id: session.id, current: session.id === current.session.id, userAgent: session.userAgent, ipAddress: session.ipAddress, lastSeenAt: session.lastSeenAt, createdAt: session.createdAt })) });
}

export async function DELETE(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const current = await getCurrentSession();
  if (!current) return Response.json({ error: "Unauthorized" }, { status: 401 });
  await revokeUserSessions(current.user.id, current.session.id);
  return Response.json({ ok: true });
}
