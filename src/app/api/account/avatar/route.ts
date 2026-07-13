import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hasTrustedOrigin, publicUser, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  try {
    const currentUser = await requireUser();
    const formData = await req.formData();
    const avatar = formData.get("avatar");

    if (!(avatar instanceof File)) return Response.json({ error: "Choose an image first" }, { status: 400 });
    const extension = ALLOWED_TYPES[avatar.type];
    if (!extension) return Response.json({ error: "Use a JPG, PNG, or WEBP image" }, { status: 400 });
    if (avatar.size > MAX_AVATAR_BYTES) return Response.json({ error: "Avatar must be 2 MB or smaller" }, { status: 400 });

    const directory = path.join(process.cwd(), "public", "uploads", "avatars");
    await mkdir(directory, { recursive: true });
    const fileName = `${currentUser.id}-${randomUUID()}.${extension}`;
    await writeFile(path.join(directory, fileName), Buffer.from(await avatar.arrayBuffer()));
    const avatarUrl = `/uploads/avatars/${fileName}`;

    const oldAvatar = currentUser.avatarUrl;
    const [updated] = await db
      .update(users)
      .set({ avatarUrl, updatedAt: new Date() })
      .where(eq(users.id, currentUser.id))
      .returning();

    if (oldAvatar?.startsWith("/uploads/avatars/")) {
      const previousPath = path.join(directory, path.basename(oldAvatar));
      await unlink(previousPath).catch(() => undefined);
    }

    return Response.json({ user: publicUser(updated) });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error && error.message === "Unauthorized" ? "Unauthorized" : "Unable to upload avatar" },
      { status: 500 }
    );
  }
}
