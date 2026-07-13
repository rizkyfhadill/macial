"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Unplug,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORMS } from "@/lib/platforms";
import type { PlatformId } from "@/lib/platforms";

type ConnectedAccount = {
  id: string;
  platform: PlatformId;
  providerUserId: string | null;
  handle: string;
  displayName: string | null;
  avatarUrl: string | null;
  status: "active" | "expired" | "error";
  scopes: string[];
  tokenExpiresAt: string | null;
  connectedAt: string;
  updatedAt: string;
};

type OAuthProviderStatus = {
  platform: PlatformId;
  label: string;
  configured: boolean;
  credentialsConfigured: boolean;
  tokenEncryptionConfigured: boolean;
  appUrlConfigured: boolean;
  clientIdEnv: string;
  clientSecretEnv: string;
  callbackUrl: string;
  scopes: string[];
};

const docs: Record<PlatformId, { console: string; guide: string; requirement: string }> = {
  facebook: { console: "https://developers.facebook.com/apps/", guide: "https://developers.facebook.com/docs/facebook-login/guides/advanced/manual-flow/", requirement: "Create a Meta app and request Page publishing permissions through App Review when required." },
  instagram: { console: "https://developers.facebook.com/apps/", guide: "https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login", requirement: "Use an Instagram professional account and configure Instagram Login in the Meta app." },
  x: { console: "https://developer.x.com/en/portal/dashboard", guide: "https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code", requirement: "Enable OAuth 2.0 in the X developer portal and add the callback URI." },
  threads: { console: "https://developers.facebook.com/apps/", guide: "https://developers.facebook.com/docs/threads/", requirement: "Create a Meta app with Threads API access and request publishing permissions when required." },
  pinterest: { console: "https://developers.pinterest.com/apps/", guide: "https://developers.pinterest.com/docs/getting-started/set-up-authentication-and-authorization/", requirement: "Create a Pinterest developer app and enable Pin write permissions." },
  tiktok: { console: "https://developers.tiktok.com/apps/", guide: "https://developers.tiktok.com/doc/login-kit-web/", requirement: "Enable Login Kit and Content Posting API. Direct publishing requires TikTok app audit." },
  linkedin: { console: "https://www.linkedin.com/developers/apps", guide: "https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow", requirement: "Add Sign In with LinkedIn and Share on LinkedIn products to request w_member_social." },
  youtube: { console: "https://console.cloud.google.com/apis/credentials", guide: "https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps", requirement: "Enable YouTube Data API v3 and configure the OAuth consent screen in Google Cloud." },
};

export default function IntegrationsPage() {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [providers, setProviders] = useState<OAuthProviderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [setupProvider, setSetupProvider] = useState<OAuthProviderStatus | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  const load = async () => {
    setLoading(true);
    const [accountsResponse, configResponse] = await Promise.all([
      fetch("/api/social-accounts", { cache: "no-store" }),
      fetch("/api/social-oauth/config", { cache: "no-store" }),
    ]);
    const accountData = await accountsResponse.json();
    const configData = await configResponse.json();
    if (accountsResponse.ok) setAccounts(accountData.accounts ?? []);
    if (configResponse.ok) setProviders(configData.providers ?? []);
    setLoading(false);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("connected");
    const oauthError = params.get("error");
    if (connected) setNotice(`${PLATFORMS.find((platform) => platform.id === connected)?.name ?? "Account"} connected successfully.`);
    if (oauthError) setError(oauthError);
    if (connected || oauthError) window.history.replaceState({}, "", "/dashboard/integrations");
    void load();
  }, []);

  const beginOAuth = (platform: PlatformId) => {
    window.location.assign(`/api/social-oauth/${platform}`);
  };

  const disconnect = async (account: ConnectedAccount) => {
    setBusy(account.id);
    setError("");
    const response = await fetch(`/api/social-accounts/${account.id}`, { method: "DELETE" });
    const data = await response.json();
    setBusy(null);
    if (!response.ok) return setError(data.error || "Unable to disconnect account.");
    setAccounts((current) => current.filter((item) => item.id !== account.id));
    setNotice(`${account.handle} has been disconnected.`);
  };

  const copy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1600);
  };

  const configuredCount = providers.filter((provider) => provider.configured).length;
  const activeCount = accounts.filter((account) => account.status === "active").length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Integrations</h1>
          <p className="mt-1 text-sm text-ink-soft">Connect social accounts using each platform&apos;s official OAuth authorization flow.</p>
        </div>
        <div className="flex gap-2 text-xs font-medium"><Badge variant="brand">{activeCount} connected</Badge><Badge variant="outline">{configuredCount}/{PLATFORMS.length} OAuth configured</Badge></div>
      </div>

      <Card className="mb-6 border-brand-200 bg-brand-50/30 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700"><ShieldCheck className="h-5 w-5" /></div>
          <div className="flex-1"><h2 className="text-sm font-semibold text-ink">Official OAuth only</h2><p className="mt-1 text-sm leading-relaxed text-ink-soft">Macial redirects you to the platform&apos;s official consent screen. Access and refresh tokens are encrypted before they are stored, and are never sent to the browser.</p></div>
        </div>
      </Card>

      {notice && <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><Check className="mt-0.5 h-4 w-4 shrink-0" />{notice}</div>}
      {error && <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}

      {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{PLATFORMS.map((platform) => <Card key={platform.id} className="h-60 animate-pulse bg-gray-50" />)}</div> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PLATFORMS.map((platform) => {
          const account = accounts.find((item) => item.platform === platform.id);
          const provider = providers.find((item) => item.platform === platform.id);
          const isConfigured = provider?.configured ?? false;
          return (
            <Card key={platform.id} interactive className="flex min-h-[244px] flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ backgroundColor: platform.bgColor, color: platform.color }}><PlatformIcon platform={platform.id} className="h-5 w-5" /></span>
                {account ? account.status === "active" ? <Badge variant="success"><Check className="h-3 w-3" />Connected</Badge> : <Badge variant="warning"><AlertTriangle className="h-3 w-3" />{account.status}</Badge> : isConfigured ? <Badge variant="outline">Ready</Badge> : <Badge variant="default">Setup needed</Badge>}
              </div>
              <div className="mt-4 flex-1"><h3 className="text-base font-semibold text-ink">{platform.name}</h3>{account ? <><p className="mt-1 truncate text-sm text-ink-soft">{account.handle}</p><p className="mt-1 text-xs text-ink-soft">Authorized {new Date(account.connectedAt).toLocaleDateString()} · {account.scopes.length} scopes</p></> : <p className="mt-2 text-sm leading-relaxed text-ink-soft">{isConfigured ? "Authorize this account on the official provider consent screen." : "Add provider credentials and the callback URI before connecting."}</p>}</div>
              {account ? <div className="mt-5 flex gap-2"><Button size="sm" variant="secondary" className="flex-1" onClick={() => beginOAuth(platform.id)}><RefreshCw className="h-3.5 w-3.5" />Reconnect</Button><Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" disabled={busy === account.id} onClick={() => void disconnect(account)}>{busy === account.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unplug className="h-4 w-4" />}</Button></div> : isConfigured ? <Button size="sm" className="mt-5 w-full" onClick={() => beginOAuth(platform.id)}><KeyRound className="h-3.5 w-3.5" />Connect with OAuth</Button> : <Button size="sm" variant="secondary" className="mt-5 w-full" onClick={() => provider && setSetupProvider(provider)}>View setup <ChevronRight className="h-3.5 w-3.5" /></Button>}
            </Card>
          );
        })}
      </div>}

      {setupProvider && <div className="fixed inset-0 z-50 grid place-items-end bg-black/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"><Card className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-600">OAuth setup</p><h2 className="mt-1 text-xl font-semibold text-ink">Connect {setupProvider.label}</h2><p className="mt-2 text-sm leading-relaxed text-ink-soft">Create an official developer app, set the callback URI exactly, then add credentials to the server environment.</p></div><button onClick={() => setSetupProvider(null)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-ink" aria-label="Close setup guide"><X className="h-5 w-5" /></button></div>
        <div className="mt-6 space-y-4"><div className="rounded-2xl border border-gray-200 p-4"><p className="text-xs font-semibold text-ink">1. Add this exact callback URI in the provider console</p><div className="mt-2 flex items-center gap-2 rounded-xl bg-gray-50 p-2.5"><code className="min-w-0 flex-1 break-all text-xs text-ink">{setupProvider.callbackUrl}</code><Button size="sm" variant="secondary" onClick={() => void copy(setupProvider.callbackUrl, "callback")}><Copy className="h-3.5 w-3.5" />{copied === "callback" ? "Copied" : "Copy"}</Button></div></div>
          <div className="rounded-2xl border border-gray-200 p-4"><p className="text-xs font-semibold text-ink">2. Add credentials to your server environment</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{[setupProvider.clientIdEnv, setupProvider.clientSecretEnv, "SOCIAL_TOKEN_ENCRYPTION_KEY"].map((key) => <code key={key} className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-ink">{key}=…</code>)}</div><p className="mt-2 text-xs leading-relaxed text-ink-soft">Use a high-entropy value for SOCIAL_TOKEN_ENCRYPTION_KEY. Never expose these variables with NEXT_PUBLIC_.</p></div>
          <div className="rounded-2xl border border-gray-200 p-4"><p className="text-xs font-semibold text-ink">3. Request only the required scopes</p><div className="mt-2 flex flex-wrap gap-1.5">{setupProvider.scopes.map((scope) => <Badge key={scope} variant="brand">{scope}</Badge>)}</div><p className="mt-3 text-xs leading-relaxed text-ink-soft">{docs[setupProvider.platform].requirement}</p></div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Button variant="secondary" onClick={() => setSetupProvider(null)}>Close</Button><a href={docs[setupProvider.platform].guide} target="_blank" rel="noreferrer"><Button className="w-full sm:w-auto">Read official guide <ExternalLink className="h-4 w-4" /></Button></a><a href={docs[setupProvider.platform].console} target="_blank" rel="noreferrer"><Button variant="outline" className="w-full sm:w-auto">Open developer console <ExternalLink className="h-4 w-4" /></Button></a></div>
      </Card></div>}
    </div>
  );
}
