import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { appOriginIsConfigured, resolveAppOrigin } from "@/lib/app-url";
import {
  authorizationUrl,
  createPkcePair,
  createSignedSocialOAuthState,
  socialOAuthConfig,
  socialOAuthProvider,
  socialTokenEncryptionIsConfigured,
} from "@/lib/social-oauth";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "macial_social_oauth";

function integrationUrl(origin: string, params: Record<string, string>) {
  const url = new URL("/dashboard/integrations", origin);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url;
}

export async function GET(req: NextRequest, context: { params: Promise<{ platform: string }> }) {
  const origin = resolveAppOrigin(req.nextUrl.origin);
  const user = await getCurrentUser();
  if (!user) {
    const login = new URL("/login", origin);
    login.searchParams.set("next", "/dashboard/integrations");
    return NextResponse.redirect(login);
  }

  const { platform } = await context.params;
  const provider = socialOAuthProvider(platform);
  const config = socialOAuthConfig(platform);
  if (!provider || !config || !socialTokenEncryptionIsConfigured() || !appOriginIsConfigured()) {
    return NextResponse.redirect(integrationUrl(origin, { error: `${provider?.label ?? "This platform"} OAuth is not configured yet. Add APP_URL, provider credentials, and an encryption key.` }));
  }

  const state = randomBytes(32).toString("base64url");
  const pkce = provider.usePkce ? createPkcePair() : undefined;
  const serialized = createSignedSocialOAuthState({
    platform: provider.id,
    state,
    verifier: pkce?.verifier,
    userId: user.id,
  });

  const response = NextResponse.redirect(authorizationUrl(provider.id, origin, state, pkce));
  response.cookies.set(STATE_COOKIE, serialized, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });
  return response;
}
