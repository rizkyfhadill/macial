import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword, hasTrustedOrigin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Invalid email").max(254),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(req: NextRequest) {
  try {
    if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
    const parsed = registerSchema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await db.query.users.findFirst({ where: eq(users.email, normalizedEmail) });
    if (existing) return Response.json({ error: "Email already registered" }, { status: 409 });

    const [user] = await db.insert(users).values({
      name: parsed.data.name,
      email: normalizedEmail,
      passwordHash: await hashPassword(parsed.data.password),
      emailVerified: true,
    }).returning();

    // Registration intentionally does not create a session. The user confirms the flow by signing in.
    return Response.json({ ok: true, user: { id: user.id, email: user.email } }, { status: 201 });
  } catch {
    return Response.json({ error: "Unable to create your account. Please try again." }, { status: 500 });
  }
}
