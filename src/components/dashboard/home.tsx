"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  TrendingUp,
  CalendarClock,
  CheckCircle2,
  XCircle,
  Plug,
  PenSquare,
  Upload,
  Sparkles,
  ArrowUpRight,
  MoreHorizontal,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORM_MAP } from "@/lib/platforms";
import { formatRelative } from "@/lib/utils";
import type { PlatformId } from "@/lib/platforms";

interface DashboardHomeProps {
  userName: string;
  posts: {
    id: string;
    caption: string;
    status: string;
    platforms: string[];
    scheduledAt: Date | null;
    publishedAt: Date | null;
    createdAt: Date;
  }[];
  accounts: {
    id: string;
    platform: string;
    handle: string;
    status: string;
  }[];
  notifications: {
    id: string;
    title: string;
    message: string;
    type: string;
    read: boolean | null;
    createdAt: Date;
  }[];
  stats: {
    total: number;
    scheduled: number;
    published: number;
    failed: number;
  };
}

const statusConfig: Record<
  string,
  { label: string; variant: "success" | "warning" | "danger" | "brand" | "default" }
> = {
  published: { label: "Published", variant: "success" },
  scheduled: { label: "Scheduled", variant: "brand" },
  draft: { label: "Draft", variant: "default" },
  failed: { label: "Failed", variant: "danger" },
  queued: { label: "Queued", variant: "warning" },
};

const weekData = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 50 },
  { day: "Thu", value: 80 },
  { day: "Fri", value: 72 },
  { day: "Sat", value: 90 },
  { day: "Sun", value: 55 },
];

export function DashboardHome({
  userName,
  posts,
  accounts,
  notifications,
  stats,
}: DashboardHomeProps) {
  const statCards = [
    {
      label: "Total Posts",
      value: stats.total,
      icon: TrendingUp,
      trend: "+12%",
      trendUp: true,
      color: "brand",
    },
    {
      label: "Scheduled",
      value: stats.scheduled,
      icon: CalendarClock,
      trend: "+5",
      trendUp: true,
      color: "amber",
    },
    {
      label: "Published",
      value: stats.published,
      icon: CheckCircle2,
      trend: "+8%",
      trendUp: true,
      color: "emerald",
    },
    {
      label: "Connected",
      value: accounts.length,
      icon: Plug,
      trend: accounts.length > 0 ? "Active" : "0",
      trendUp: accounts.length > 0,
      color: "violet",
    },
  ];

  const colorMap: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
  };

  const maxValue = Math.max(...weekData.map((d) => d.value));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Welcome */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Welcome back, {userName.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Here&apos;s what&apos;s happening with your social media today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/bulk">
            <Button variant="secondary" size="sm">
              <Upload className="h-4 w-4" />
              Bulk Upload
            </Button>
          </Link>
          <Link href="/dashboard/create">
            <Button size="sm">
              <PenSquare className="h-4 w-4" />
              Create Post
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Card interactive className="p-5">
              <div className="flex items-start justify-between">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${colorMap[stat.color]}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <span
                  className={`flex items-center gap-0.5 text-xs font-medium ${
                    stat.trendUp ? "text-emerald-600" : "text-gray-400"
                  }`}
                >
                  <ArrowUpRight className="h-3 w-3" />
                  {stat.trend}
                </span>
              </div>
              <div className="mt-4">
                <div className="text-2xl font-bold text-ink">{stat.value}</div>
                <div className="text-sm text-ink-soft">{stat.label}</div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Activity chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between p-5 pb-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Posting Activity</h2>
              <p className="text-xs text-ink-soft">Posts published this week</p>
            </div>
            <Badge variant="brand">This week</Badge>
          </div>
          <div className="px-5 pb-5">
            <div className="flex h-48 items-end justify-between gap-2">
              {weekData.map((d, i) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(d.value / maxValue) * 100}%` }}
                      transition={{ duration: 0.6, delay: i * 0.08 }}
                      className="w-full rounded-t-lg bg-gradient-to-t from-brand-500/50 to-brand-500"
                    />
                  </div>
                  <span className="text-xs text-ink-soft">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Quick actions */}
        <Card className="p-5">
          <h2 className="text-base font-semibold text-ink">Quick Actions</h2>
          <div className="mt-4 space-y-2">
            {[
              { label: "Create Post", desc: "Compose a new post", icon: PenSquare, href: "/dashboard/create" },
              { label: "Bulk Upload", desc: "Import CSV / ZIP", icon: Upload, href: "/dashboard/bulk" },
              { label: "AI Caption", desc: "Generate with AI", icon: Sparkles, href: "/dashboard/create" },
              { label: "Connect Account", desc: "Add social platform", icon: Plug, href: "/dashboard/integrations" },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition-all hover:border-brand-200 hover:bg-brand-50/30"
              >
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-gray-50 text-ink-soft transition-colors group-hover:bg-brand-500 group-hover:text-white">
                  <action.icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-ink">{action.label}</div>
                  <div className="text-xs text-ink-soft">{action.desc}</div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-gray-300 transition-colors group-hover:text-brand-500" />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent posts */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between p-5 pb-3">
            <h2 className="text-base font-semibold text-ink">Recent Posts</h2>
            <Link href="/dashboard/scheduled">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </div>
          <div className="px-5 pb-5">
            {posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-12 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gray-50">
                  <PenSquare className="h-6 w-6 text-gray-400" />
                </div>
                <p className="mt-3 text-sm font-medium text-ink">No posts yet</p>
                <p className="text-xs text-ink-soft">Create your first post to get started</p>
                <Link href="/dashboard/create" className="mt-4">
                  <Button size="sm">
                    <PenSquare className="h-4 w-4" />
                    Create Post
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {posts.map((post) => {
                  const status = statusConfig[post.status] || statusConfig.draft;
                  return (
                    <div
                      key={post.id}
                      className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition-colors hover:bg-gray-50"
                    >
                      <div className="flex -space-x-1.5">
                        {(post.platforms as PlatformId[]).slice(0, 4).map((p) => {
                          const platform = PLATFORM_MAP[p];
                          if (!platform) return null;
                          return (
                            <span
                              key={p}
                              className="grid h-7 w-7 place-items-center rounded-lg border-2 border-white"
                              style={{ backgroundColor: platform.bgColor, color: platform.color }}
                            >
                              <PlatformIcon platform={p} className="h-3.5 w-3.5" />
                            </span>
                          );
                        })}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {post.caption}
                        </p>
                        <p className="text-xs text-ink-soft">
                          {formatRelative(post.createdAt)}
                        </p>
                      </div>
                      <Badge variant={status.variant}>{status.label}</Badge>
                      <button className="text-gray-300 hover:text-ink">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Notifications / Connected accounts */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between p-5 pb-3">
              <h2 className="text-base font-semibold text-ink">Connected Accounts</h2>
              <Link href="/dashboard/integrations">
                <Button variant="ghost" size="sm">
                  Manage
                </Button>
              </Link>
            </div>
            <div className="px-5 pb-5">
              {accounts.length === 0 ? (
                <div className="py-6 text-center">
                  <Plug className="mx-auto h-6 w-6 text-gray-300" />
                  <p className="mt-2 text-xs text-ink-soft">No accounts connected</p>
                  <Link href="/dashboard/integrations">
                    <Button size="sm" variant="secondary" className="mt-3">
                      Connect now
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {accounts.slice(0, 5).map((acc) => {
                    const platform = PLATFORM_MAP[acc.platform as PlatformId];
                    if (!platform) return null;
                    return (
                      <div
                        key={acc.id}
                        className="surface-row flex items-center gap-3 rounded-lg p-2"
                      >
                        <span
                          className="grid h-8 w-8 place-items-center rounded-lg"
                          style={{ backgroundColor: platform.bgColor, color: platform.color }}
                        >
                          <PlatformIcon platform={acc.platform as PlatformId} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-ink">
                            {acc.handle}
                          </div>
                          <div className="text-xs text-ink-soft">{platform.name}</div>
                        </div>
                        <span
                          className={`h-2 w-2 rounded-full ${
                            acc.status === "active" ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div className="p-5 pb-3">
              <h2 className="text-base font-semibold text-ink">Notifications</h2>
            </div>
            <div className="px-5 pb-5">
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-soft">
                  No notifications
                </p>
              ) : (
                <div className="space-y-3">
                  {notifications.map((n) => (
                    <div key={n.id} className="flex gap-2.5">
                      <span
                        className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                          n.type === "success"
                            ? "bg-emerald-500"
                            : n.type === "error"
                            ? "bg-red-500"
                            : n.type === "warning"
                            ? "bg-amber-500"
                            : "bg-brand-500"
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-ink">{n.title}</p>
                        <p className="text-xs text-ink-soft">{n.message}</p>
                        <p className="mt-0.5 text-[10px] text-gray-400">
                          {formatRelative(n.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
