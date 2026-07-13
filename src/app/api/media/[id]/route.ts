import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { media } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
const schema = z.object({ favorite: z.boolean().optional(), folder: z.string().trim().min(1).max(100).optional() });

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser(); const { id } = await context.params; const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    const [item] = await db.update(media).set(parsed.data).where(and(eq(media.id, id), eq(media.userId, user.id))).returning();
    if (!item) return Response.json({ error: "Media not found" }, { status: 404 });
    return Response.json({ media: item });
  } catch { return Response.json({ error: "Unauthorized" }, { status: 401 }); }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser(); const { id } = await context.params;
    const [item] = await db.delete(media).where(and(eq(media.id, id), eq(media.userId, user.id))).returning();
    if (!item) return Response.json({ error: "Media not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Unauthorized" }, { status: 401 }); }
}
