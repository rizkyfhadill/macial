"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Play, Sparkles, TrendingUp, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORMS } from "@/lib/platforms";
import type { PlatformId } from "@/lib/platforms";

const floatingPlatforms: PlatformId[] = [
  "facebook",
  "instagram",
  "x",
  "threads",
  "pinterest",
  "tiktok",
  "linkedin",
  "youtube",
];

function DashboardMockup() {
  return (
    <div className="relative w-full max-w-xl">
      {/* glow */}
      <div className="absolute -inset-4 -z-10 rounded-[32px] bg-gradient-to-br from-brand-500/20 via-brand-400/10 to-transparent blur-2xl" />

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card">
        {/* top bar */}
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-1 text-xs text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            app.macial.io/dashboard
          </div>
          <div className="w-10" />
        </div>

        {/* body */}
        <div className="grid grid-cols-[140px_1fr]">
          {/* sidebar */}
          <div className="border-r border-gray-100 p-3">
            <div className="mb-4 flex items-center gap-2 px-1">
              <div className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-brand-500 to-brand-600">
                <span className="text-[8px] font-bold text-white">M</span>
              </div>
              <span className="text-xs font-bold text-ink">Macial</span>
            </div>
            {[
              { label: "Dashboard", active: true, icon: TrendingUp },
              { label: "Create", icon: Sparkles },
              { label: "Calendar", icon: Calendar },
              { label: "Analytics", icon: TrendingUp },
            ].map((item) => (
              <div
                key={item.label}
                className={`mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] ${
                  item.active
                    ? "bg-brand-50 font-medium text-brand-700"
                    : "text-ink-soft"
                }`}
              >
                <item.icon className="h-3 w-3" />
                {item.label}
              </div>
            ))}
          </div>

          {/* main */}
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-ink">Overview</div>
                <div className="text-[10px] text-ink-soft">Welcome back, Alex</div>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-brand-500 px-2 py-1 text-[10px] font-medium text-white">
                + New Post
              </div>
            </div>

            {/* stat cards */}
            <div className="mb-3 grid grid-cols-3 gap-2">
              {[
                { label: "Posts", value: "248", trend: "+12%" },
                { label: "Reach", value: "1.2M", trend: "+24%" },
                { label: "Engaged", value: "84K", trend: "+8%" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-gray-100 bg-gray-50/50 p-2"
                >
                  <div className="text-[9px] text-ink-soft">{stat.label}</div>
                  <div className="text-sm font-bold text-ink">{stat.value}</div>
                  <div className="text-[9px] font-medium text-emerald-600">
                    {stat.trend}
                  </div>
                </div>
              ))}
            </div>

            {/* chart */}
            <div className="rounded-lg border border-gray-100 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-medium text-ink">
                  Weekly Activity
                </span>
                <span className="text-[9px] text-ink-soft">Last 7 days</span>
              </div>
              <div className="flex h-16 items-end gap-1.5">
                {[40, 65, 50, 80, 55, 90, 70].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-gradient-to-t from-brand-500/40 to-brand-500"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>

            {/* scheduled list */}
            <div className="mt-2 space-y-1.5">
              {[
                { p: "instagram" as PlatformId, t: "Product launch reel", time: "2:30 PM" },
                { p: "linkedin" as PlatformId, t: "Company update post", time: "4:00 PM" },
                { p: "x" as PlatformId, t: "Thread: 10 tips", time: "6:15 PM" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-lg border border-gray-100 px-2 py-1.5"
                >
                  <span
                    className="grid h-5 w-5 place-items-center rounded"
                    style={{ backgroundColor: PLATFORMS.find((p) => p.id === item.p)?.bgColor }}
                  >
                    <PlatformIcon
                      platform={item.p}
                      className="h-3 w-3"
                    />
                  </span>
                  <span className="flex-1 truncate text-[10px] text-ink">
                    {item.t}
                  </span>
                  <span className="text-[9px] text-ink-soft">{item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* background decorations */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-fade-b opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-500/15 via-brand-400/5 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-40 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* left */}
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-ink-soft shadow-soft"
            >
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Now with AI Caption Generator
              <ArrowRight className="h-3 w-3" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="mt-6 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl"
            >
              Post Once,
              <br />
              Publish{" "}
              <span className="gradient-text">Everywhere.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mt-6 max-w-lg text-pretty text-lg text-ink-soft"
            >
              Manage all your social media from one dashboard. Schedule posts,
              bulk upload, optimize captions with AI, and publish to every
              platform with a single click.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link href="/register">
                <Button size="lg" className="group">
                  Get Started
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="#demo">
                <Button size="lg" variant="secondary">
                  <Play className="h-4 w-4" />
                  Watch Demo
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft"
            >
              <span className="flex items-center gap-1.5">
                <span className="text-emerald-500">✓</span> Semua fitur aktif
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-emerald-500">✓</span> Tanpa paket berlangganan
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-emerald-500">✓</span> Untuk workspace pribadi
              </span>
            </motion.div>
          </div>

          {/* right - mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            <DashboardMockup />

            {/* floating platform logos */}
            {floatingPlatforms.map((platformId, i) => {
              const platform = PLATFORMS.find((p) => p.id === platformId)!;
              const positions = [
                "left-0 top-8",
                "right-0 top-4",
                "-left-6 top-1/3",
                "-right-4 top-1/4",
                "left-4 bottom-16",
                "right-2 bottom-8",
                "-left-8 bottom-24",
                "right-1/2 -top-4",
              ];
              return (
                <motion.div
                  key={platformId}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.6 + i * 0.08,
                  }}
                  className={`absolute ${positions[i % positions.length]} z-20 hidden sm:block`}
                  style={{
                    animation: `float ${5 + (i % 4)}s ease-in-out infinite`,
                    animationDelay: `${i * 0.3}s`,
                  }}
                >
                  <div
                    className="grid h-11 w-11 place-items-center rounded-2xl border border-white/60 bg-white/90 shadow-glow backdrop-blur"
                    style={{ color: platform.color }}
                  >
                    <PlatformIcon platform={platformId} className="h-5 w-5" />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
