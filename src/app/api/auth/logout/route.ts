import { NextRequest } from "next/server";
import { hasTrustedOrigin, revokeCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  await revokeCurrentSession();
  return Response.json({ ok: true });
}
