import { cookies } from "next/headers";
import { and, eq, isNull, lt } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { passwordResetTokens, sessions, users } from "@/db/schema";

export const SESSION_COOKIE = "macial_session";
const SESSION_TTL_DAYS = 30;
const RESET_TTL_MINUTES = 30;

function createOpaqueToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function getRequestMetadata(request?: Request) {
  if (!request) return {};
  return {
    userAgent: request.headers.get("user-agent")?.slice(0, 500) ?? null,
    ipAddress:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      null,
  };
}

export async function createSession(
  userId: string,
  metadata: { userAgent?: string | null; ipAddress?: string | null } = {}
) {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86_400_000);

  await db.delete(sessions).where(and(eq(sessions.userId, userId), lt(sessions.expiresAt, new Date())));
  await db.insert(sessions).values({
    userId,
    token: hashSessionToken(token),
    expiresAt,
    lastSeenAt: new Date(),
    userAgent: metadata.userAgent ?? null,
    ipAddress: metadata.ipAddress ?? null,
  });

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    maxAge: SESSION_TTL_DAYS * 86_400,
    path: "/",
  });
}

async function getRawSessionToken() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: new Date(0),
    maxAge: 0,
    path: "/",
  });
}

export async function revokeCurrentSession() {
  const token = await getRawSessionToken();
  if (token) await db.delete(sessions).where(eq(sessions.token, hashSessionToken(token)));
  await clearSessionCookie();
}

export async function getSessionFromToken(rawToken: string) {
  if (!rawToken) return null;
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.token, hashSessionToken(rawToken)),
  });
  if (!session) return null;

  if (session.expiresAt <= new Date()) {
    await db.delete(sessions).where(eq(sessions.id, session.id));
    return null;
  }

  const user = await db.query.users.findFirst({ where: eq(users.id, session.userId) });
  if (!user) {
    await db.delete(sessions).where(eq(sessions.id, session.id));
    return null;
  }

  const fiveMinutesAgo = new Date(Date.now() - 5 * 60_000);
  if (session.lastSeenAt < fiveMinutesAgo) {
    await db.update(sessions).set({ lastSeenAt: new Date() }).where(eq(sessions.id, session.id));
  }

  return { user, session };
}

export async function getCurrentSession() {
  const token = await getRawSessionToken();
  if (!token) return null;
  const current = await getSessionFromToken(token);
  if (!current) await clearSessionCookie();
  return current;
}

export async function getCurrentUser() {
  return (await getCurrentSession())?.user ?? null;
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("Forbidden");
  return user;
}

export async function revokeUserSessions(userId: string, exceptSessionId?: string) {
  if (exceptSessionId) {
    const all = await db.query.sessions.findMany({ where: eq(sessions.userId, userId) });
    const otherIds = all.filter((session) => session.id !== exceptSessionId).map((session) => session.id);
    await Promise.all(otherIds.map((id) => db.delete(sessions).where(eq(sessions.id, id))));
    return;
  }
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export async function createPasswordResetToken(userId: string) {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + RESET_TTL_MINUTES * 60_000);
  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
  await db.insert(passwordResetTokens).values({ userId, tokenHash: hashSessionToken(token), expiresAt });
  return { token, expiresAt };
}

export async function resetPasswordWithToken(token: string, password: string) {
  const record = await db.query.passwordResetTokens.findFirst({
    where: and(eq(passwordResetTokens.tokenHash, hashSessionToken(token)), isNull(passwordResetTokens.usedAt)),
  });
  if (!record || record.expiresAt <= new Date()) return false;

  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash: await hashPassword(password), updatedAt: new Date() }).where(eq(users.id, record.userId));
    await tx.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, record.id));
    await tx.delete(sessions).where(eq(sessions.userId, record.userId));
  });
  return true;
}

export function hasTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function publicUser(user: CurrentUser) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role as "admin" | "user",
    timezone: user.timezone,
    notificationPreferences: user.notificationPreferences ?? {
      email: true,
      push: true,
      slack: false,
      discord: false,
    },
  };
}
