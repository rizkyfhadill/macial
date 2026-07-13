"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  MousePointerClick,
  Users,
  Download,
  FileText,
  Calendar,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORMS } from "@/lib/platforms";

const overviewStats = [
  { label: "Total Reach", value: "1.24M", change: "+24%", icon: Eye, color: "brand" },
  { label: "Engagement", value: "84.2K", change: "+12%", icon: Heart, color: "rose" },
  { label: "Clicks", value: "42.8K", change: "+8%", icon: MousePointerClick, color: "sky" },
  { label: "Followers", value: "312K", change: "+18%", icon: Users, color: "violet" },
];

const reachData = [
  { day: "Mon", value: 120 },
  { day: "Tue", value: 180 },
  { day: "Wed", value: 150 },
  { day: "Thu", value: 220 },
  { day: "Fri", value: 280 },
  { day: "Sat", value: 200 },
  { day: "Sun", value: 160 },
];

const engagementData = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 62 },
  { day: "Wed", value: 58 },
  { day: "Thu", value: 78 },
  { day: "Fri", value: 92 },
  { day: "Sat", value: 70 },
  { day: "Sun", value: 55 },
];

const topPosts = [
  { title: "Product launch reel", platform: "instagram", reach: "284K", engagement: "8.4%" },
  { title: "Behind the scenes video", platform: "tiktok", reach: "198K", engagement: "12.1%" },
  { title: "Customer success story", platform: "linkedin", reach: "156K", engagement: "5.2%" },
  { title: "Weekly tips thread", platform: "x", reach: "124K", engagement: "3.8%" },
];

const colorMap: Record<string, string> = {
  brand: "bg-brand-50 text-brand-600",
  rose: "bg-rose-50 text-rose-600",
  sky: "bg-sky-50 text-sky-600",
  violet: "bg-violet-50 text-violet-600",
};

function LineChart({ data, color }: { data: { day: string; value: number }[]; color: string }) {
  const max = Math.max(...data.map((d) => d.value));
  const width = 100;
  const height = 40;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (d.value / max) * height;
    return `${x},${y}`;
  });
  const pathD = `M ${points.join(" L ")}`;
  const areaD = `${pathD} L ${width},${height} L 0,${height} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-32 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#grad-${color})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (d.value / max) * height;
        return <circle key={i} cx={x} cy={y} r="1.5" fill={color} vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

export default function AnalyticsPage() {
  const maxReach = Math.max(...reachData.map((d) => d.value));

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Analytics</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Track performance across all your social accounts.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button variant="secondary" size="sm" className="w-full sm:w-auto">
            <FileText className="h-4 w-4" />
            Export Excel
          </Button>
          <Button variant="secondary" size="sm" className="w-full sm:w-auto">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Date range tabs */}
      <div className="mb-6 flex flex-wrap gap-1.5">
        {["7 days", "30 days", "90 days", "12 months"].map((range, i) => (
          <button
            key={range}
            className={`min-h-10 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              i === 1
                ? "bg-ink text-white"
                : "border border-gray-200 bg-white text-ink-soft hover:bg-gray-50"
            }`}
          >
            {range}
          </button>
        ))}
      </div>

      {/* Overview stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overviewStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card interactive className="p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${colorMap[stat.color]}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600">
                  <TrendingUp className="h-3 w-3" />
                  {stat.change}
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

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Reach</h2>
              <p className="text-xs text-ink-soft">Total impressions over time</p>
            </div>
            <Badge variant="brand">+24%</Badge>
          </div>
          <LineChart data={reachData} color="#00A69E" />
          <div className="mt-2 flex justify-between text-xs text-ink-soft">
            {reachData.map((d) => (
              <span key={d.day}>{d.day}</span>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Engagement</h2>
              <p className="text-xs text-ink-soft">Likes, comments & shares</p>
            </div>
            <Badge variant="brand">+12%</Badge>
          </div>
          <LineChart data={engagementData} color="#EC4899" />
          <div className="mt-2 flex justify-between text-xs text-ink-soft">
            {engagementData.map((d) => (
              <span key={d.day}>{d.day}</span>
            ))}
          </div>
        </Card>
      </div>

      {/* Engagement breakdown */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-ink">Engagement Breakdown</h2>
          <div className="mt-4 space-y-3">
            {[
              { label: "Likes", value: 48200, pct: 62, icon: Heart, color: "bg-rose-500" },
              { label: "Comments", value: 12400, pct: 16, icon: MessageCircle, color: "bg-sky-500" },
              { label: "Shares", value: 8600, pct: 11, icon: Share2, color: "bg-emerald-500" },
              { label: "Clicks", value: 8400, pct: 11, icon: MousePointerClick, color: "bg-violet-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-ink-soft">
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </span>
                  <span className="font-medium text-ink">
                    {(item.value / 1000).toFixed(1)}K
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.pct}%` }}
                    transition={{ duration: 0.6 }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Follower growth */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Follower Growth</h2>
            <Badge variant="success">+18%</Badge>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-ink">312,480</span>
              <span className="text-sm text-ink-soft">total followers</span>
            </div>
            <div className="mt-4 flex h-24 items-end gap-1">
              {[40, 55, 48, 62, 70, 65, 80, 75, 88, 92, 85, 100].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: i * 0.05 }}
                  className="flex-1 rounded-t bg-gradient-to-t from-brand-500/40 to-brand-500"
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-ink-soft">
              <span>Jan</span>
              <span>Mar</span>
              <span>Jun</span>
              <span>Sep</span>
              <span>Dec</span>
            </div>
          </div>
        </Card>

        {/* Platform performance */}
        <Card className="p-5">
          <h2 className="text-base font-semibold text-ink">Platform Performance</h2>
          <div className="mt-4 space-y-3">
            {PLATFORMS.slice(0, 5).map((platform, i) => (
              <div key={platform.id} className="flex items-center gap-3">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                  style={{ backgroundColor: platform.bgColor, color: platform.color }}
                >
                  <PlatformIcon platform={platform.id} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{platform.name}</span>
                    <span className="text-ink-soft">
                      {Math.round(100 - i * 12)}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${100 - i * 12}%` }}
                      transition={{ duration: 0.5, delay: i * 0.08 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: platform.color }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top posts */}
      <Card className="mt-6">
        <div className="flex items-center justify-between p-5 pb-3">
          <h2 className="text-base font-semibold text-ink">Top Performing Posts</h2>
          <Button variant="ghost" size="sm">View all</Button>
        </div>
        <div className="px-5 pb-5">
          <div className="space-y-2">
            {topPosts.map((post, i) => {
              const platform = PLATFORMS.find((p) => p.name.toLowerCase().startsWith(post.platform))!;
              return (
                <div
                  key={i}
                  className="flex items-center gap-4 rounded-xl border border-gray-100 p-3 transition-colors hover:bg-gray-50/50"
                >
                  <span className="text-sm font-bold text-gray-300">#{i + 1}</span>
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                    style={{ backgroundColor: platform.bgColor, color: platform.color }}
                  >
                    <PlatformIcon platform={platform.id} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{post.title}</p>
                    <p className="text-xs text-ink-soft">{platform.name}</p>
                  </div>
                  <div className="flex shrink-0 gap-2 sm:gap-4">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-ink">{post.reach}</div>
                      <div className="text-[10px] text-ink-soft">Reach</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-emerald-600">{post.engagement}</div>
                      <div className="text-[10px] text-ink-soft">Engagement</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
