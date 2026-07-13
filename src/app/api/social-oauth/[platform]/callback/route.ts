import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { notifications, socialAccounts } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { resolveAppOrigin } from "@/lib/app-url";
import {
  encryptSocialToken,
  exchangeSocialCode,
  readSignedSocialOAuthState,
  socialOAuthProvider,
} from "@/lib/social-oauth";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "macial_social_oauth";

function destination(origin: string, params: Record<string, string>) {
  const url = new URL("/dashboard/integrations", origin);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url;
}

function clearState(response: NextResponse) {
  response.cookies.set(STATE_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}

export async function GET(req: NextRequest, context: { params: Promise<{ platform: string }> }) {
  const origin = resolveAppOrigin(req.nextUrl.origin);
  const { platform } = await context.params;
  const provider = socialOAuthProvider(platform);
  const callbackError = req.nextUrl.searchParams.get("error");
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = readSignedSocialOAuthState(req.cookies.get(STATE_COOKIE)?.value);
  const user = await getCurrentUser();

  if (!user) return clearState(NextResponse.redirect(destination(origin, { error: "Your session expired. Please sign in and reconnect the account." })));
  if (!provider || !savedState || savedState.platform !== provider.id || savedState.state !== state || savedState.userId !== user.id) {
    return clearState(NextResponse.redirect(destination(origin, { error: "Connection verification failed. Please try again." })));
  }
  if (callbackError || !code) {
    return clearState(NextResponse.redirect(destination(origin, { error: "The provider connection was cancelled or denied." })));
  }

  try {
    const result = await exchangeSocialCode(provider.id, origin, code, savedState.verifier);
    if (!result.identity.providerUserId) throw new Error("Provider identity is missing");
    const expiresIn = result.expiresIn && Number.isFinite(result.expiresIn) && result.expiresIn > 0 ? result.expiresIn : null;
    const tokenExpiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000) : null;
    const values = {
      providerUserId: result.identity.providerUserId,
      handle: result.identity.handle || provider.label,
      displayName: result.identity.displayName || provider.label,
      avatarUrl: result.identity.avatarUrl,
      accessToken: encryptSocialToken(result.accessToken),
      refreshToken: result.refreshToken ? encryptSocialToken(result.refreshToken) : null,
      tokenType: result.tokenType,
      scopes: result.scopes,
      tokenExpiresAt,
      status: "active" as const,
      updatedAt: new Date(),
    };

    const existing = await db.query.socialAccounts.findFirst({
      where: and(eq(socialAccounts.userId, user.id), eq(socialAccounts.platform, provider.id)),
    });
    if (existing) {
      await db.update(socialAccounts).set(values).where(eq(socialAccounts.id, existing.id));
    } else {
      await db.insert(socialAccounts).values({ userId: user.id, platform: provider.id, ...values });
    }

    await db.insert(notifications).values({
      userId: user.id,
      type: "success",
      title: `${provider.label} connected`,
      message: `${values.handle} is authorized and ready for publishing.`,
    });

    return clearState(NextResponse.redirect(destination(origin, { connected: provider.id })));
  } catch (error) {
    console.error("Social OAuth callback failed", {
      platform: provider.id,
      errorType: error instanceof Error ? error.name : "UnknownError",
    });
    return clearState(NextResponse.redirect(destination(origin, { error: `Unable to connect ${provider.label}. Check the provider settings and callback URL.` })));
  }
}
