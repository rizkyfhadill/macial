import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hasTrustedOrigin, publicUser, requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username can contain at most 30 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username may only use letters, numbers, and underscores");

const updateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100).optional(),
  username: usernameSchema.nullable().optional(),
  email: z.string().trim().email("Enter a valid email").max(254).optional(),
  role: z.enum(["admin", "user"]).optional(),
});

async function adminCount() {
  const allUsers = await db.query.users.findMany({ columns: { role: true } });
  return allUsers.filter((user) => user.role === "admin").length;
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });

    const target = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!target) return Response.json({ error: "User not found" }, { status: 404 });
    if (id === admin.id && parsed.data.role && parsed.data.role !== "admin") {
      return Response.json({ error: "You cannot remove your own admin access" }, { status: 400 });
    }
    if (target.role === "admin" && parsed.data.role === "user" && (await adminCount()) <= 1) {
      return Response.json({ error: "At least one admin must remain" }, { status: 400 });
    }

    const email = parsed.data.email?.toLowerCase();
    const username = parsed.data.username === null ? null : parsed.data.username?.toLowerCase();
    if (email && email !== target.email) {
      const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
      if (existing) return Response.json({ error: "That email address is already in use" }, { status: 409 });
    }
    if (username && username !== target.username) {
      const existing = await db.query.users.findFirst({ where: eq(users.username, username) });
      if (existing) return Response.json({ error: "That username is already in use" }, { status: 409 });
    }

    const [updated] = await db
      .update(users)
      .set({
        ...parsed.data,
        ...(email ? { email } : {}),
        ...(parsed.data.username !== undefined ? { username } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return Response.json({ user: publicUser(updated) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    return Response.json({ error: message === "Forbidden" ? "Forbidden" : "Unauthorized" }, { status: message === "Forbidden" ? 403 : 401 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    if (id === admin.id) return Response.json({ error: "You cannot delete your own account" }, { status: 400 });
    const target = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!target) return Response.json({ error: "User not found" }, { status: 404 });
    if (target.role === "admin" && (await adminCount()) <= 1) {
      return Response.json({ error: "At least one admin must remain" }, { status: 400 });
    }
    await db.delete(users).where(eq(users.id, id));
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    return Response.json({ error: message === "Forbidden" ? "Forbidden" : "Unauthorized" }, { status: message === "Forbidden" ? 403 : 401 });
  }
}
