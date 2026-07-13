import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { appOriginIsConfigured, resolveAppOrigin } from "@/lib/app-url";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "macial_oauth_state";

function configFor(provider: string, origin: string) {
  const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;
  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) return null;
    return { clientId, clientSecret, redirectUri, authUrl: "https://accounts.google.com/o/oauth2/v2/auth", scope: "openid email profile" };
  }
  if (provider === "github") {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (!clientId || !clientSecret) return null;
    return { clientId, clientSecret, redirectUri, authUrl: "https://github.com/login/oauth/authorize", scope: "read:user user:email" };
  }
  return null;
}

export async function GET(req: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const origin = resolveAppOrigin(req.nextUrl.origin);
  const { provider } = await context.params;
  const mode = req.nextUrl.searchParams.get("mode") === "register" ? "register" : "login";
  const config = configFor(provider, origin);
  if (!config || !appOriginIsConfigured()) {
    const login = new URL("/login", origin);
    login.searchParams.set("error", `${provider} OAuth is not configured yet`);
    return NextResponse.redirect(login);
  }

  const state = randomBytes(24).toString("base64url");
  const authorizationUrl = new URL(config.authUrl);
  authorizationUrl.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: config.scope,
    state,
  }).toString();

  const response = NextResponse.redirect(authorizationUrl);
  response.cookies.set(STATE_COOKIE, `${provider}.${mode}.${state}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });
  return response;
}
