import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { PlatformId } from "@/lib/platforms";
import { appOriginIsConfigured, resolveAppOrigin } from "@/lib/app-url";

export type SocialOAuthPlatform = PlatformId;

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
  data?: Array<{ access_token?: string; expires_in?: number; user_id?: string; permissions?: string }>;
};

export type SocialIdentity = {
  providerUserId: string;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
};

type SocialProvider = {
  id: SocialOAuthPlatform;
  label: string;
  clientIdEnv: string;
  clientSecretEnv: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: string[];
  scopeSeparator?: "," | " ";
  clientIdParam?: string;
  clientSecretParam?: string;
  useClientBasicAuth?: boolean;
  usePkce?: boolean;
  authorizationParams?: Record<string, string>;
  profile: (accessToken: string) => Promise<SocialIdentity>;
};

const META_VERSION = "v25.0";

type SocialOAuthState = {
  platform: SocialOAuthPlatform;
  state: string;
  verifier?: string;
  userId: string;
};

export function socialTokenEncryptionIsConfigured() {
  return Boolean(process.env.SOCIAL_TOKEN_ENCRYPTION_KEY && process.env.SOCIAL_TOKEN_ENCRYPTION_KEY.length >= 32);
}

function socialStateSecret() {
  const secret = process.env.SOCIAL_OAUTH_STATE_SECRET || process.env.SOCIAL_TOKEN_ENCRYPTION_KEY;
  if (!secret) throw new Error("SOCIAL_TOKEN_ENCRYPTION_KEY is required before connecting social accounts");
  return secret;
}

export function createSignedSocialOAuthState(payload: SocialOAuthState) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", socialStateSecret()).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function readSignedSocialOAuthState(value?: string): SocialOAuthState | null {
  try {
    if (!value) return null;
    const [encodedPayload, signature] = value.split(".");
    if (!encodedPayload || !signature) return null;
    const expected = createHmac("sha256", socialStateSecret()).update(encodedPayload).digest("base64url");
    const suppliedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) return null;
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as Partial<SocialOAuthState>;
    if (!payload.platform || !payload.state || !payload.userId || !socialOAuthProvider(payload.platform)) return null;
    return payload as SocialOAuthState;
  } catch {
    return null;
  }
}

async function fetchJson(url: string, init?: RequestInit) {
  const response = await fetch(url, { ...init, cache: "no-store" });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message = typeof data.error === "object" && data.error && "message" in data.error
      ? String((data.error as { message?: string }).message)
      : typeof data.message === "string"
        ? data.message
        : "Provider request failed";
    throw new Error(message);
  }
  return data;
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

const providers: Record<SocialOAuthPlatform, SocialProvider> = {
  facebook: {
    id: "facebook",
    label: "Facebook",
    clientIdEnv: "META_APP_ID",
    clientSecretEnv: "META_APP_SECRET",
    authorizationUrl: `https://www.facebook.com/${META_VERSION}/dialog/oauth`,
    tokenUrl: `https://graph.facebook.com/${META_VERSION}/oauth/access_token`,
    scopes: ["public_profile", "pages_show_list", "pages_read_engagement", "pages_manage_posts"],
    scopeSeparator: ",",
    profile: async (accessToken) => {
      const profile = await fetchJson(`https://graph.facebook.com/${META_VERSION}/me?fields=id,name,picture.type(large)&access_token=${encodeURIComponent(accessToken)}`);
      const name = stringValue(profile.name, "Facebook account");
      const picture = profile.picture as { data?: { url?: string } } | undefined;
      return { providerUserId: stringValue(profile.id), handle: name, displayName: name, avatarUrl: picture?.data?.url ?? null };
    },
  },
  instagram: {
    id: "instagram",
    label: "Instagram",
    clientIdEnv: "INSTAGRAM_APP_ID",
    clientSecretEnv: "INSTAGRAM_APP_SECRET",
    authorizationUrl: "https://www.instagram.com/oauth/authorize",
    tokenUrl: "https://api.instagram.com/oauth/access_token",
    scopes: ["instagram_business_basic", "instagram_business_content_publish"],
    scopeSeparator: ",",
    authorizationParams: { enable_fb_login: "true" },
    profile: async (accessToken) => {
      const profile = await fetchJson(`https://graph.instagram.com/me?fields=user_id,username,name,profile_picture_url&access_token=${encodeURIComponent(accessToken)}`);
      const username = stringValue(profile.username, "instagram");
      return { providerUserId: stringValue(profile.user_id, stringValue(profile.id)), handle: `@${username}`, displayName: stringValue(profile.name, username), avatarUrl: stringValue(profile.profile_picture_url) || null };
    },
  },
  x: {
    id: "x",
    label: "X",
    clientIdEnv: "X_CLIENT_ID",
    clientSecretEnv: "X_CLIENT_SECRET",
    authorizationUrl: "https://x.com/i/oauth2/authorize",
    tokenUrl: "https://api.x.com/2/oauth2/token",
    scopes: ["tweet.read", "tweet.write", "users.read", "offline.access", "media.write"],
    scopeSeparator: " ",
    usePkce: true,
    profile: async (accessToken) => {
      const profile = await fetchJson("https://api.x.com/2/users/me?user.fields=profile_image_url,name,username", { headers: { Authorization: `Bearer ${accessToken}` } });
      const data = profile.data as Record<string, unknown> | undefined;
      const username = stringValue(data?.username, "x");
      return { providerUserId: stringValue(data?.id), handle: `@${username}`, displayName: stringValue(data?.name, username), avatarUrl: stringValue(data?.profile_image_url) || null };
    },
  },
  threads: {
    id: "threads",
    label: "Threads",
    clientIdEnv: "THREADS_APP_ID",
    clientSecretEnv: "THREADS_APP_SECRET",
    authorizationUrl: "https://threads.net/oauth/authorize",
    tokenUrl: "https://graph.threads.net/oauth/access_token",
    scopes: ["threads_basic", "threads_content_publish"],
    scopeSeparator: ",",
    profile: async (accessToken) => {
      const profile = await fetchJson(`https://graph.threads.net/${META_VERSION}/me?fields=id,username,threads_profile_picture_url&access_token=${encodeURIComponent(accessToken)}`);
      const username = stringValue(profile.username, "threads");
      return { providerUserId: stringValue(profile.id), handle: `@${username}`, displayName: username, avatarUrl: stringValue(profile.threads_profile_picture_url) || null };
    },
  },
  pinterest: {
    id: "pinterest",
    label: "Pinterest",
    clientIdEnv: "PINTEREST_APP_ID",
    clientSecretEnv: "PINTEREST_APP_SECRET",
    authorizationUrl: "https://www.pinterest.com/oauth/",
    tokenUrl: "https://api.pinterest.com/v5/oauth/token",
    scopes: ["user_accounts:read", "boards:read", "pins:read", "pins:write"],
    scopeSeparator: ",",
    useClientBasicAuth: true,
    profile: async (accessToken) => {
      const profile = await fetchJson("https://api.pinterest.com/v5/user_account", { headers: { Authorization: `Bearer ${accessToken}` } });
      const username = stringValue(profile.username, "pinterest");
      return { providerUserId: stringValue(profile.id, username), handle: `@${username}`, displayName: stringValue(profile.business_name, stringValue(profile.username, "Pinterest account")), avatarUrl: stringValue(profile.profile_image) || null };
    },
  },
  tiktok: {
    id: "tiktok",
    label: "TikTok",
    clientIdEnv: "TIKTOK_CLIENT_KEY",
    clientSecretEnv: "TIKTOK_CLIENT_SECRET",
    authorizationUrl: "https://www.tiktok.com/v2/auth/authorize/",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    scopes: ["user.info.basic", "video.publish", "video.upload"],
    scopeSeparator: ",",
    clientIdParam: "client_key",
    clientSecretParam: "client_secret",
    profile: async (accessToken) => {
      const profile = await fetchJson("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url", { headers: { Authorization: `Bearer ${accessToken}` } });
      const data = profile.data as { user?: Record<string, unknown> } | undefined;
      const user = data?.user;
      const displayName = stringValue(user?.display_name, "TikTok account");
      return { providerUserId: stringValue(user?.open_id), handle: displayName, displayName, avatarUrl: stringValue(user?.avatar_url) || null };
    },
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    clientIdEnv: "LINKEDIN_CLIENT_ID",
    clientSecretEnv: "LINKEDIN_CLIENT_SECRET",
    authorizationUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    scopes: ["openid", "profile", "email", "w_member_social"],
    scopeSeparator: " ",
    profile: async (accessToken) => {
      const profile = await fetchJson("https://api.linkedin.com/v2/userinfo", { headers: { Authorization: `Bearer ${accessToken}` } });
      const name = stringValue(profile.name, "LinkedIn account");
      return { providerUserId: stringValue(profile.sub), handle: name, displayName: name, avatarUrl: stringValue(profile.picture) || null };
    },
  },
  youtube: {
    id: "youtube",
    label: "YouTube",
    clientIdEnv: "YOUTUBE_CLIENT_ID",
    clientSecretEnv: "YOUTUBE_CLIENT_SECRET",
    authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: ["https://www.googleapis.com/auth/youtube.upload"],
    scopeSeparator: " ",
    authorizationParams: { access_type: "offline", prompt: "consent" },
    profile: async (accessToken) => {
      const profile = await fetchJson("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { Authorization: `Bearer ${accessToken}` } });
      const item = (profile.items as Array<{ id?: string; snippet?: { title?: string; thumbnails?: { default?: { url?: string } } } }> | undefined)?.[0];
      const title = item?.snippet?.title ?? "YouTube channel";
      return { providerUserId: item?.id ?? "", handle: title, displayName: title, avatarUrl: item?.snippet?.thumbnails?.default?.url ?? null };
    },
  },
};

export function socialOAuthProvider(platform: string): SocialProvider | null {
  return platform in providers ? providers[platform as SocialOAuthPlatform] : null;
}

export function socialOAuthConfig(platform: string) {
  const provider = socialOAuthProvider(platform);
  if (!provider) return null;
  const clientId = process.env[provider.clientIdEnv];
  const clientSecret = process.env[provider.clientSecretEnv];
  return clientId && clientSecret ? { provider, clientId, clientSecret } : null;
}

export function socialOAuthStatuses(requestOrigin: string) {
  const origin = resolveAppOrigin(requestOrigin);
  const appUrlConfigured = appOriginIsConfigured();
  return (Object.keys(providers) as SocialOAuthPlatform[]).map((platform) => {
    const provider = providers[platform];
    const credentialsConfigured = Boolean(process.env[provider.clientIdEnv] && process.env[provider.clientSecretEnv]);
    const tokenEncryptionConfigured = socialTokenEncryptionIsConfigured();
    return {
      platform,
      label: provider.label,
      configured: credentialsConfigured && tokenEncryptionConfigured && appUrlConfigured,
      credentialsConfigured,
      tokenEncryptionConfigured,
      appUrlConfigured,
      clientIdEnv: provider.clientIdEnv,
      clientSecretEnv: provider.clientSecretEnv,
      callbackUrl: `${origin}/api/social-oauth/${platform}/callback`,
      scopes: provider.scopes,
    };
  });
}

export function createPkcePair() {
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function authorizationUrl(platform: SocialOAuthPlatform, origin: string, state: string, pkce?: { challenge: string }) {
  const config = socialOAuthConfig(platform);
  if (!config) throw new Error("OAuth credentials are not configured");
  const { provider, clientId } = config;
  const redirectUri = `${origin}/api/social-oauth/${platform}/callback`;
  const params = new URLSearchParams({
    response_type: "code",
    [provider.clientIdParam ?? "client_id"]: clientId,
    redirect_uri: redirectUri,
    state,
    scope: provider.scopes.join(provider.scopeSeparator ?? " "),
    ...(provider.authorizationParams ?? {}),
  });
  if (provider.usePkce && pkce) {
    params.set("code_challenge", pkce.challenge);
    params.set("code_challenge_method", "S256");
  }
  return `${provider.authorizationUrl}?${params.toString()}`;
}

export async function exchangeSocialCode(platform: SocialOAuthPlatform, origin: string, code: string, verifier?: string) {
  const config = socialOAuthConfig(platform);
  if (!config) throw new Error("OAuth credentials are not configured");
  const { provider, clientId, clientSecret } = config;
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: `${origin}/api/social-oauth/${platform}/callback`,
  });
  if (provider.usePkce) {
    body.set("client_id", clientId);
    if (verifier) body.set("code_verifier", verifier);
  } else if (!provider.useClientBasicAuth) {
    body.set(provider.clientIdParam ?? "client_id", clientId);
    body.set(provider.clientSecretParam ?? "client_secret", clientSecret);
  }

  const headers: Record<string, string> = { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" };
  if (provider.useClientBasicAuth) headers.Authorization = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
  const response = await fetch(provider.tokenUrl, { method: "POST", headers, body, cache: "no-store" });
  const raw = (await response.json().catch(() => ({}))) as TokenResponse;
  const token = raw.access_token ?? raw.data?.[0]?.access_token;
  if (!response.ok || !token) throw new Error("The provider did not return an access token");
  return {
    accessToken: token,
    refreshToken: raw.refresh_token ?? null,
    expiresIn: raw.expires_in ?? raw.data?.[0]?.expires_in ?? null,
    tokenType: raw.token_type ?? "Bearer",
    scopes: (raw.scope ?? raw.data?.[0]?.permissions ?? provider.scopes.join(" ")).split(/[\s,]+/).filter(Boolean),
    identity: await provider.profile(token),
  };
}

function encryptionKey() {
  const secret = process.env.SOCIAL_TOKEN_ENCRYPTION_KEY;
  if (!secret || secret.length < 32) {
    throw new Error("SOCIAL_TOKEN_ENCRYPTION_KEY must be at least 32 characters before connecting social accounts");
  }
  return createHash("sha256").update(secret).digest();
}

export function encryptSocialToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1.${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptSocialToken(payload: string) {
  const [version, ivValue, tagValue, encryptedValue] = payload.split(".");
  if (version !== "v1" || !ivValue || !tagValue || !encryptedValue) throw new Error("Invalid encrypted token payload");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivValue, "base64url"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encryptedValue, "base64url")), decipher.final()]).toString("utf8");
}
