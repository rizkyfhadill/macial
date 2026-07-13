"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Sparkles,
  Layers,
  Calendar,
  Wand2,
  Upload,
  CalendarDays,
  BarChart3,
  Users,
  CheckCircle2,
  FolderOpen,
  ArrowRight,
  Plus,
  Minus,
  Star,
} from "lucide-react";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORMS } from "@/lib/platforms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PlatformId } from "@/lib/platforms";

/* ----------------------------- Trusted By ----------------------------- */
const dummyBrands = [
  "Lumen",
  "Northwind",
  "Cobalt",
  "Vertex",
  "Halcyon",
  "Quanta",
  "Aperture",
  "Meridian",
];

export function TrustedBy() {
  return (
    <section className="border-y border-gray-100 bg-gray-50/50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
          Trusted by 12,000+ creators & teams worldwide
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {dummyBrands.map((brand) => (
            <span
              key={brand}
              className="text-lg font-bold tracking-tight text-gray-400 transition-colors hover:text-ink"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Features ----------------------------- */
const features = [
  {
    icon: Sparkles,
    title: "Create Once",
    desc: "Compose a single post with rich media and reuse it across every channel.",
  },
  {
    icon: Layers,
    title: "Multi Publish",
    desc: "Automatically distribute to all connected platforms in one click.",
  },
  {
    icon: Calendar,
    title: "Schedule",
    desc: "Queue posts at the perfect time with smart timezone-aware scheduling.",
  },
  {
    icon: Wand2,
    title: "AI Caption",
    desc: "Let AI tailor captions, hashtags and tone for each platform automatically.",
  },
  {
    icon: Upload,
    title: "Bulk Upload",
    desc: "Import hundreds of posts via CSV, Excel or ZIP and let us queue them.",
  },
  {
    icon: CalendarDays,
    title: "Calendar",
    desc: "Visual monthly, weekly and daily calendars with drag-and-drop rescheduling.",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    desc: "Reach, engagement, clicks and follower growth across every account.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    desc: "Invite teammates, assign roles and collaborate on content seamlessly.",
  },
  {
    icon: CheckCircle2,
    title: "Approval Workflow",
    desc: "Route posts through review stages before anything goes live.",
  },
  {
    icon: FolderOpen,
    title: "Media Library",
    desc: "Organize photos, videos and carousels with folders, tags and favorites.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="brand">Features</Badge>
          <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Everything you need to run social media
          </h2>
          <p className="mt-4 text-pretty text-lg text-ink-soft">
            A complete toolkit from creation to analytics — built for speed,
            designed for scale.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
              className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/5 transition-transform duration-500 group-hover:scale-150" />
              <div className="relative">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {feature.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- How It Works ----------------------------- */
const steps = [
  { n: "01", title: "Connect accounts", desc: "Link your social profiles with secure OAuth." },
  { n: "02", title: "Upload media", desc: "Add images, videos or carousels from any device." },
  { n: "03", title: "Write caption", desc: "Compose once — AI adapts it per platform." },
  { n: "04", title: "Pick platforms", desc: "Choose which networks should receive the post." },
  { n: "05", title: "Set schedule", desc: "Publish now or queue for the perfect moment." },
  { n: "06", title: "Auto publish", desc: "Sit back — Macial handles the rest." },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden border-y border-gray-100 bg-gray-50/50 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="brand">How it works</Badge>
          <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            From idea to published in 6 steps
          </h2>
          <p className="mt-4 text-pretty text-lg text-ink-soft">
            A workflow so smooth, you'll wonder how you ever managed without it.
          </p>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="relative rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold text-brand-500/20">
                  {step.n}
                </span>
                {i < steps.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 text-gray-300 lg:block" />
                )}
              </div>
              <h3 className="mt-3 text-base font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-ink-soft">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Integrations ----------------------------- */
const extraIntegrations = [
  { name: "Google Drive", color: "#4285F4" },
  { name: "Dropbox", color: "#0061FF" },
  { name: "Canva", color: "#00C4CC" },
  { name: "Notion", color: "#111827" },
];

export function Integrations() {
  return (
    <section id="integrations" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge variant="brand">Integrations</Badge>
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Connect every channel you already use
            </h2>
            <p className="mt-4 text-pretty text-lg text-ink-soft">
              Native OAuth integrations with all major platforms, plus cloud
              storage and design tools. Auto-refreshing tokens keep everything
              connected.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button>Connect accounts</Button>
              <Button variant="secondary">View all integrations</Button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {PLATFORMS.map((platform, i) => (
              <motion.div
                key={platform.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 transition-all hover:-translate-y-1 hover:shadow-card"
              >
                <span
                  className="grid h-10 w-10 place-items-center rounded-xl transition-transform group-hover:scale-110"
                  style={{ backgroundColor: platform.bgColor, color: platform.color }}
                >
                  <PlatformIcon platform={platform.id} className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-ink">{platform.name}</span>
              </motion.div>
            ))}
            {extraIntegrations.map((item, i) => (
              <div
                key={item.name}
                className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 p-4"
              >
                <span
                  className="grid h-10 w-10 place-items-center rounded-xl bg-white text-sm font-bold"
                  style={{ color: item.color }}
                >
                  {item.name[0]}
                </span>
                <span className="text-xs font-medium text-ink-soft">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Testimonials ----------------------------- */
const testimonials = [
  {
    quote:
      "Macial replaced three tools for us. We schedule 40+ posts a week across 8 platforms and it takes 10 minutes.",
    name: "Sarah Chen",
    role: "Head of Social, Lumen",
    avatar: "SC",
    color: "#00A69E",
  },
  {
    quote:
      "The AI caption feature is uncanny. It writes better Instagram captions than I do, and adapts tone per platform.",
    name: "Marcus Reid",
    role: "Creator, 240K followers",
    avatar: "MR",
    color: "#6366F1",
  },
  {
    quote:
      "Bulk upload saved my team during product launch week. We queued 200 posts in an afternoon.",
    name: "Priya Nair",
    role: "Marketing Lead, Cobalt",
    avatar: "PN",
    color: "#EC4899",
  },
  {
    quote:
      "The approval workflow finally gives our compliance team peace of mind. Nothing goes out without review.",
    name: "David Park",
    role: "Brand Director, Vertex",
    avatar: "DP",
    color: "#F59E0B",
  },
  {
    quote:
      "Analytics are genuinely useful — not vanity metrics. We can finally attribute reach to campaigns.",
    name: "Elena Rossi",
    role: "Growth, Halcyon",
    avatar: "ER",
    color: "#10B981",
  },
  {
    quote:
      "Switched from Hootsuite and never looked back. Faster, prettier, and a third of the price.",
    name: "Tom Becker",
    role: "Founder, Quanta",
    avatar: "TB",
    color: "#8B5CF6",
  },
];

export function Testimonials() {
  return (
    <section className="border-y border-gray-100 bg-gray-50/50 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="brand">Testimonials</Badge>
          <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Loved by creators and teams
          </h2>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-sm text-ink-soft">4.9/5 from 2,400+ reviews</span>
          </div>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.1 }}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div className="mb-3 flex">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <blockquote className="flex-1 text-sm leading-relaxed text-ink">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div
                  className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: t.color }}
                >
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold text-ink">{t.name}</div>
                  <div className="text-xs text-ink-soft">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- FAQ ----------------------------- */
const faqs = [
  {
    q: "Which platforms does Macial support?",
    a: "Macial supports Facebook, Instagram, X (Twitter), Threads, Pinterest, TikTok, LinkedIn and YouTube Shorts. New integrations are added every month.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. Macial is a fully cloud-based platform. Just sign in from any modern browser and you're ready to publish.",
  },
  {
    q: "How does the AI caption generator work?",
    a: "Our AI analyzes your caption and rewrites it to match each platform's best practices — adjusting length, tone, hashtags and emojis automatically.",
  },
  {
    q: "Can my team collaborate on posts?",
    a: "Yes. Invite teammates, assign roles, and route posts through an approval workflow whenever you need it. Collaboration is available in your personal workspace.",
  },
  {
    q: "Is my data secure?",
    a: "All social tokens are encrypted at rest. We use OAuth for connections and never store your passwords. Macial is SOC 2 Type II compliant.",
  },
  {
    q: "Are there feature limits for a personal workspace?",
    a: "No. Macial is configured as a personal workspace, so every available feature is ready to use without subscription tiers or feature gates."
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="border-y border-gray-100 bg-gray-50/50 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="brand">FAQ</Badge>
          <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>
        <div className="mt-10 space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="text-sm font-semibold text-ink">{faq.q}</span>
                {open === i ? (
                  <Minus className="h-4 w-4 shrink-0 text-ink-soft" />
                ) : (
                  <Plus className="h-4 w-4 shrink-0 text-ink-soft" />
                )}
              </button>
              <motion.div
                initial={false}
                animate={{
                  height: open === i ? "auto" : 0,
                  opacity: open === i ? 1 : 0,
                }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <p className="px-5 pb-4 text-sm leading-relaxed text-ink-soft">
                  {faq.a}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- CTA ----------------------------- */
export function CTASection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 px-8 py-16 text-center sm:px-16">
          <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" />
          <div className="relative">
            <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to take your social media on autopilot?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-brand-50/90">
              Join 12,000+ creators and teams who publish smarter with Macial.
              Semua fitur aktif untuk membantu Anda mengelola konten dari satu tempat.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-white text-brand-700 hover:bg-brand-50"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-white hover:bg-white/10"
                >
                  Explore dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
