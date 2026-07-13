import { clearSessionCookie, getCurrentUser, publicUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    // A route handler can clear invalid/expired browser state safely.
    await clearSessionCookie();
    return Response.json({ user: null }, { status: 401 });
  }
  return Response.json(
    { user: publicUser(user) },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
