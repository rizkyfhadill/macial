import { desc, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { socialAccounts } from "@/db/schema";
import { hasTrustedOrigin, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const accounts = await db.query.socialAccounts.findMany({
      where: eq(socialAccounts.userId, user.id),
      orderBy: desc(socialAccounts.connectedAt),
      columns: {
        id: true,
        platform: true,
        providerUserId: true,
        handle: true,
        displayName: true,
        avatarUrl: true,
        status: true,
        scopes: true,
        tokenExpiresAt: true,
        connectedAt: true,
        updatedAt: true,
      },
    });
    return Response.json({ accounts }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  return Response.json(
    { error: "Connect accounts through the official OAuth flow." },
    { status: 405 }
  );
}
