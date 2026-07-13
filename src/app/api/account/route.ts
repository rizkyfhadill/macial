import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hasTrustedOrigin, publicUser, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username can contain at most 30 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username may only use letters, numbers, and underscores");

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100).optional(),
  username: usernameSchema.nullable().optional(),
  email: z.string().trim().email("Enter a valid email").max(254).optional(),
  timezone: z.string().trim().min(1).max(100).optional(),
  notificationPreferences: z
    .object({ email: z.boolean(), push: z.boolean(), slack: z.boolean(), discord: z.boolean() })
    .optional(),
});

export async function GET() {
  try {
    return Response.json(
      { user: publicUser(await requireUser()) },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const currentUser = await requireUser();
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const data = parsed.data;
    const email = data.email?.toLowerCase();
    const username = data.username === undefined
      ? undefined
      : data.username === null
        ? null
        : data.username.toLowerCase();

    if (email && email !== currentUser.email) {
      const existingEmail = await db.query.users.findFirst({ where: eq(users.email, email) });
      if (existingEmail) return Response.json({ error: "That email address is already in use" }, { status: 409 });
    }

    if (username && username !== currentUser.username) {
      const existingUsername = await db.query.users.findFirst({ where: eq(users.username, username) });
      if (existingUsername) return Response.json({ error: "That username is already in use" }, { status: 409 });
    }

    const [updated] = await db
      .update(users)
      .set({ ...data, ...(email ? { email } : {}), ...(username ? { username } : {}), updatedAt: new Date() })
      .where(eq(users.id, currentUser.id))
      .returning();

    return Response.json({ user: publicUser(updated) });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error && error.message === "Unauthorized" ? "Unauthorized" : "Unable to save changes" },
      { status: 500 }
    );
  }
}
