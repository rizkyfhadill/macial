import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { socialAccounts } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  return Response.json(
    { error: "Reconnect through the provider OAuth flow to update an account token." },
    { status: 405 }
  );
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const [account] = await db
      .delete(socialAccounts)
      .where(and(eq(socialAccounts.id, id), eq(socialAccounts.userId, user.id)))
      .returning({ id: socialAccounts.id });
    if (!account) return Response.json({ error: "Account not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}
