import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { oauthAccounts, users } from "@/db/schema";
import { createSession, getRequestMetadata } from "@/lib/auth";
import { resolveAppOrigin } from "@/lib/app-url";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "macial_oauth_state";
const SESSION_COOKIE = "macial_session";

type Provider = "google" | "github";

type OAuthConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  tokenUrl: string;
};

function getConfig(provider: string, origin: string): OAuthConfig | null {
  const redirectUri = `${origin}/api/auth/oauth/${provider}/callback`;
  if (provider === "google" && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    return { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, redirectUri, tokenUrl: "https://oauth2.googleapis.com/token" };
  }
  if (provider === "github" && process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    return { clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET, redirectUri, tokenUrl: "https://github.com/login/oauth/access_token" };
  }
  return null;
}

async function getIdentity(provider: Provider, accessToken: string) {
  if (provider === "google") {
    const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${accessToken}` } });
    if (!response.ok) throw new Error("Google profile request failed");
    const profile = (await response.json()) as { sub: string; email?: string; name?: string; picture?: string; email_verified?: boolean };
    if (!profile.email || !profile.email_verified) throw new Error("Google email is not verified");
    return { id: profile.sub, email: profile.email.toLowerCase(), name: profile.name || profile.email.split("@")[0], avatarUrl: profile.picture ?? null };
  }

  const profileResponse = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
  });
  if (!profileResponse.ok) throw new Error("GitHub profile request failed");
  const profile = (await profileResponse.json()) as { id: number; login: string; name?: string; email?: string; avatar_url?: string };
  let email = profile.email;
  if (!email) {
    const emailResponse = await fetch("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
    });
    const emails = (await emailResponse.json()) as { email: string; primary: boolean; verified: boolean }[];
    email = emails.find((entry) => entry.primary && entry.verified)?.email ?? emails.find((entry) => entry.verified)?.email;
  }
  if (!email) throw new Error("GitHub did not return a verified email");
  return { id: String(profile.id), email: email.toLowerCase(), name: profile.name || profile.login, avatarUrl: profile.avatar_url ?? null };
}

function fail(origin: string, message: string) {
  const login = new URL("/login", origin);
  login.searchParams.set("error", message);
  return NextResponse.redirect(login);
}

export async function GET(req: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const origin = resolveAppOrigin(req.nextUrl.origin);
  try {
    const { provider } = await context.params;
    if (provider !== "google" && provider !== "github") return fail(origin, "Unsupported OAuth provider");
    const code = req.nextUrl.searchParams.get("code");
    const state = req.nextUrl.searchParams.get("state");
    const expected = req.cookies.get(STATE_COOKIE)?.value;
    const [expectedProvider, mode, expectedState] = expected?.split(".") ?? [];
    if (!code || !state || expectedProvider !== provider || expectedState !== state || (mode !== "login" && mode !== "register")) {
      return fail(origin, "Your sign-in session expired. Please try again.");
    }

    const config = getConfig(provider, origin);
    if (!config) return fail(origin, `${provider} OAuth is not configured yet`);

    const tokenResponse = await fetch(config.tokenUrl, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: config.redirectUri,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = (await tokenResponse.json()) as { access_token?: string; refresh_token?: string; expires_in?: number; error?: string };
    if (!tokenResponse.ok || !tokenData.access_token) return fail(origin, "Unable to complete OAuth sign-in");

    const identity = await getIdentity(provider, tokenData.access_token);
    let account = await db.query.oauthAccounts.findFirst({ where: and(eq(oauthAccounts.provider, provider), eq(oauthAccounts.providerAccountId, identity.id)) });
    let user;
    if (account) {
      user = await db.query.users.findFirst({ where: eq(users.id, account.userId) });
    } else {
      user = await db.query.users.findFirst({ where: eq(users.email, identity.email) });
      if (!user) {
        [user] = await db.insert(users).values({ name: identity.name, email: identity.email, avatarUrl: identity.avatarUrl, emailVerified: true }).returning();
      }
      [account] = await db.insert(oauthAccounts).values({
        userId: user.id,
        provider,
        providerAccountId: identity.id,
        // Macial uses this provider only for identity login; provider tokens are not retained.
        accessToken: null,
        refreshToken: null,
        tokenExpiresAt: null,
      }).returning();
    }
    if (!user) return fail(origin, "Unable to load your account");

    if (mode === "register") {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("registered", "1");
      loginUrl.searchParams.set("email", user.email);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.set(STATE_COOKIE, "", { expires: new Date(0), path: "/" });
      return response;
    }

    const { token, expiresAt } = await createSession(user.id, getRequestMetadata(req));
    const response = NextResponse.redirect(new URL("/dashboard", req.url));
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: expiresAt,
      path: "/",
    });
    response.cookies.set(STATE_COOKIE, "", { expires: new Date(0), path: "/" });
    return response;
  } catch {
return fail(origin, "Unable to complete OAuth sign-in");
  }
}
