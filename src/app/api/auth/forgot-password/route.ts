import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createPasswordResetToken, hasTrustedOrigin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const schema = z.object({ email: z.string().trim().email().max(254) });

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Enter a valid email" }, { status: 400 });

  const user = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email.toLowerCase()) });
  // Always return a generic response to prevent account enumeration.
  if (!user) return Response.json({ ok: true });

  const { token } = await createPasswordResetToken(user.id);
  const resetUrl = new URL(`/reset-password?token=${encodeURIComponent(token)}`, req.url).toString();

  // Integrate this URL with an email service in production. During local development it
  // is returned so the full recovery flow remains testable without external credentials.
  return Response.json(
    process.env.NODE_ENV === "production" ? { ok: true } : { ok: true, resetUrl }
  );
}
