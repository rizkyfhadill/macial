"use client";

import { useEffect, useState } from "react";
import { Bell, Loader2, Shield, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Preferences = {
  email: boolean;
  push: boolean;
  slack: boolean;
  discord: boolean;
};

type Account = {
  name: string;
  email: string;
  timezone: string | null;
  notificationPreferences: Preferences;
};

type ActiveSession = {
  id: string;
  current: boolean;
  userAgent: string | null;
  ipAddress: string | null;
  lastSeenAt: string;
};

const timezones = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Asia/Tokyo",
  "Asia/Jakarta",
];

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
] as const;

type Tab = (typeof tabs)[number]["id"];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  const [account, setAccount] = useState<Account | null>(null);
  const [name, setName] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [preferences, setPreferences] = useState<Preferences>({
    email: true,
    push: true,
    slack: false,
    discord: false,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "" });
  const [sessions, setSessions] = useState<ActiveSession[]>([]);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/account");
      const data = await response.json();
      if (!data.user) return;
      setAccount(data.user);
      setName(data.user.name);
      setTimezone(data.user.timezone || "UTC");
      setPreferences(data.user.notificationPreferences);
    })();
  }, []);

  const saveAccount = async (update: Record<string, unknown>) => {
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) return setMessage(data.error || "Unable to save changes.");
    setAccount(data.user);
    setMessage("Changes saved successfully.");
  };

  const changePassword = async () => {
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/auth/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(password),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) return setMessage(data.error || "Unable to update password.");
    setPassword({ currentPassword: "", newPassword: "" });
    setMessage("Password updated. Other sessions have been signed out.");
  };

  const loadSessions = async () => {
    const response = await fetch("/api/auth/sessions");
    const data = await response.json();
    setSessions(data.sessions ?? []);
  };

  const revokeOtherSessions = async () => {
    await fetch("/api/auth/sessions", { method: "DELETE" });
    await loadSessions();
    setMessage("Other sessions were signed out.");
  };

  const selectTab = (nextTab: Tab) => {
    setTab(nextTab);
    setMessage("");
    if (nextTab === "security") void loadSessions();
  };

  if (!account) {
    return (
      <Card className="mx-auto max-w-5xl p-8">
        <div className="flex items-center gap-2 text-sm text-ink-soft">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your settings…
        </div>
      </Card>
    );
  }

  const failed = /unable|incorrect|must/i.test(message);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Settings</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Manage your personal workspace, preferences and security.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[210px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => selectTab(item.id)}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                tab === item.id
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-soft hover:bg-gray-50"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div>
          <Card className="p-6">
            {tab === "profile" && (
              <>
                <h2 className="text-base font-semibold text-ink">Profile</h2>
                <p className="text-xs text-ink-soft">Keep your personal workspace identity current.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" value={name} onChange={(event) => setName(event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={account.email} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Timezone</Label>
                    <select id="timezone" value={timezone} onChange={(event) => setTimezone(event.target.value)} className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20">
                      <option value={timezone}>{timezone}</option>
                      {timezones.filter((item) => item !== timezone).map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <Button disabled={saving} onClick={() => void saveAccount({ name, timezone })}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
                  </Button>
                </div>
              </>
            )}

            {tab === "notifications" && (
              <>
                <h2 className="text-base font-semibold text-ink">Notifications</h2>
                <p className="text-xs text-ink-soft">Choose how Macial keeps you informed.</p>
                <div className="mt-5 space-y-3">
                  {([
                    { key: "email", title: "Email notifications", description: "Post, account and workspace updates" },
                    { key: "push", title: "Browser notifications", description: "In-app publishing alerts" },
                    { key: "slack", title: "Slack", description: "Send notifications to Slack" },
                    { key: "discord", title: "Discord", description: "Send notifications to Discord" },
                  ] as const).map((item) => (
                    <div key={item.key} className="flex items-center justify-between rounded-xl border border-gray-100 p-4">
                      <div>
                        <div className="text-sm font-medium text-ink">{item.title}</div>
                        <div className="text-xs text-ink-soft">{item.description}</div>
                      </div>
                      <button onClick={() => setPreferences((current) => ({ ...current, [item.key]: !current[item.key] }))} className={cn("relative h-6 w-11 rounded-full transition-colors", preferences[item.key] ? "bg-brand-500" : "bg-gray-200")} aria-label={`Toggle ${item.title}`}>
                        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform", preferences[item.key] ? "translate-x-5" : "translate-x-0.5")} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end">
                  <Button disabled={saving} onClick={() => void saveAccount({ notificationPreferences: preferences })}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save preferences
                  </Button>
                </div>
              </>
            )}

            {tab === "security" && (
              <>
                <h2 className="text-base font-semibold text-ink">Security</h2>
                <p className="text-xs text-ink-soft">Update your password and control active sessions.</p>
                <div className="mt-5 rounded-xl border border-gray-100 p-4">
                  <h3 className="text-sm font-semibold text-ink">Change password</h3>
                  <div className="mt-3 space-y-3">
                    <Input type="password" placeholder="Current password" value={password.currentPassword} onChange={(event) => setPassword((current) => ({ ...current, currentPassword: event.target.value }))} />
                    <Input type="password" placeholder="New password (8+ characters)" value={password.newPassword} onChange={(event) => setPassword((current) => ({ ...current, newPassword: event.target.value }))} />
                  </div>
                  <Button size="sm" className="mt-3" disabled={saving} onClick={() => void changePassword()}>
                    Update password
                  </Button>
                </div>
                <div className="mt-4 rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">Active sessions</h3>
                      <p className="text-xs text-ink-soft">Sessions are tracked securely and expire automatically.</p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => void revokeOtherSessions()}>Sign out others</Button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {sessions.map((session) => (
                      <div key={session.id} className="rounded-lg bg-gray-50 p-3 text-sm">
                        <div className="flex flex-wrap items-center gap-2 font-medium text-ink">
                          {session.userAgent || "Unknown device"}
                          {session.current && <Badge variant="brand">Current</Badge>}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-soft">
                          {session.ipAddress || "Unknown location"} · Active {new Date(session.lastSeenAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </Card>
          {message && <p className={cn("mt-3 text-sm", failed ? "text-red-600" : "text-emerald-600")}>{message}</p>}
        </div>
      </div>
    </div>
  );
}
