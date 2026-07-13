import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, getRequestMetadata, hasTrustedOrigin, setSessionCookie, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(254),
  password: z.string().min(1, "Password is required").max(128),
});

export async function POST(req: NextRequest) {
  try {
    if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const user = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email.toLowerCase()) });
    if (!user?.passwordHash || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return Response.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const { token, expiresAt } = await createSession(user.id, getRequestMetadata(req));
    await setSessionCookie(token, expiresAt);
    return Response.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    return Response.json({ error: "Unable to sign in. Please try again." }, { status: 500 });
  }
}
