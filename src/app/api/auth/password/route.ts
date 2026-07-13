import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentSession, hashPassword, hasTrustedOrigin, revokeUserSessions, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function PATCH(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const current = await getCurrentSession();
  if (!current) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  if (!current.user.passwordHash || !(await verifyPassword(parsed.data.currentPassword, current.user.passwordHash))) {
    return Response.json({ error: "Current password is incorrect" }, { status: 400 });
  }

  await db.update(users).set({ passwordHash: await hashPassword(parsed.data.newPassword), updatedAt: new Date() }).where(eq(users.id, current.user.id));
  await revokeUserSessions(current.user.id, current.session.id);
  return Response.json({ ok: true });
}
