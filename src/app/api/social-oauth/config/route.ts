import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";
import { socialOAuthStatuses } from "@/lib/social-oauth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireUser();
    return Response.json(
      { providers: socialOAuthStatuses(req.nextUrl.origin) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    const message = error instanceof Error && error.message.includes("APP_URL")
      ? "OAuth configuration requires a valid APP_URL environment variable."
      : "Unauthorized";
    return Response.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}
