"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  PenSquare,
  Plug,
  Search,
  Settings,
  Sparkles,
  Upload,
  UserCog,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn, initials } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Create Post", href: "/dashboard/create", icon: PenSquare },
  { label: "Scheduled", href: "/dashboard/scheduled", icon: CalendarClock },
  { label: "Calendar", href: "/dashboard/calendar", icon: CalendarDays },
  { label: "Bulk Upload", href: "/dashboard/bulk", icon: Upload },
  { label: "Media Library", href: "/dashboard/media", icon: FolderOpen },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Integrations", href: "/dashboard/integrations", icon: Plug },
];

const accountItems = [
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar({ role }: { role: "admin" | "user" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleNavItems = role === "admin"
    ? [...navItems, { label: "Users", href: "/dashboard/users", icon: UserCog }]
    : navItems;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.setItem("macial-auth-version", String(Date.now()));
    window.dispatchEvent(new Event("macial-user-updated"));
    router.replace("/");
    router.refresh();
  };

  const itemClass = (active: boolean) => cn(
    "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.99]",
    active ? "bg-brand-50 text-brand-700" : "text-ink-soft hover:bg-gray-50 hover:text-ink"
  );

  const content = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-gray-100 px-5">
        <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30">
          <Logo size="sm" />
        </Link>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Menu</p>
        <div className="space-y-0.5">
          {visibleNavItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={itemClass(active)}>
                <item.icon className={cn("h-4 w-4 shrink-0", active ? "text-brand-600" : "text-gray-400 transition-colors group-hover:text-ink")} />
                <span className="truncate">{item.label}</span>
                {active && <motion.span layoutId="sidebar-active" className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />}
              </Link>
            );
          })}
        </div>
        <p className="mt-6 px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">Account</p>
        <div className="space-y-0.5">
          {accountItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={itemClass(active)}>
                <item.icon className={cn("h-4 w-4 shrink-0", active ? "text-brand-600" : "text-gray-400 transition-colors group-hover:text-ink")} />
                {item.label}
              </Link>
            );
          })}
          <button onClick={() => void logout()} className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft transition-all duration-200 hover:bg-red-50 hover:text-red-600 active:scale-[0.99]">
            <LogOut className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-red-500" />
            Logout
          </button>
        </div>
      </nav>
      <div className="m-3 shrink-0 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-brand-900">
        <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-brand-600" /><span className="text-sm font-semibold">Personal workspace</span></div>
        <p className="mt-1.5 text-xs leading-relaxed text-brand-700">Semua fitur Macial tersedia untuk workspace pribadi Anda.</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-gray-100 bg-white lg:block">{content}</aside>
      <AnimatePresence>
        {mobileOpen && <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
          <motion.aside initial={{ x: -340, opacity: 0.8 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -340, opacity: 0.8 }} transition={{ type: "spring", damping: 30, stiffness: 320 }} className="fixed inset-y-2 left-2 z-50 w-[min(19rem,calc(100vw-1rem))] overflow-hidden rounded-2xl bg-white shadow-card lg:hidden">
            {content}
          </motion.aside>
        </>}
      </AnimatePresence>
      <button onClick={() => setMobileOpen((value) => !value)} className="fixed left-3 top-3 z-30 grid h-11 w-11 place-items-center rounded-xl border border-gray-200 bg-white shadow-soft transition-colors hover:bg-gray-50 active:scale-[0.97] lg:hidden" aria-label="Toggle dashboard menu">
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
    </>
  );
}

export function DashboardTopbar({ user }: { user: { name: string; username: string | null; email: string; avatarUrl: string | null } }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-100 bg-white/90 px-3 backdrop-blur-md sm:gap-4 sm:px-6 lg:px-8">
      <div className="w-11 shrink-0 lg:hidden" />
      <div className="relative hidden max-w-md flex-1 sm:block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input placeholder="Search posts, media, accounts..." className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-ink placeholder:text-gray-400 transition-all hover:border-gray-300 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10" /></div>
      <div className="flex flex-1 items-center justify-end gap-2 sm:flex-none">
        <Link href="/dashboard/create"><Button size="sm" className="hidden sm:inline-flex"><PenSquare className="h-4 w-4" />New Post</Button></Link>
        <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-gray-200 bg-white text-ink-soft transition-colors hover:bg-gray-50 active:scale-[0.98]" aria-label="Notifications"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-500" /></button>
        <Link href="/dashboard/profile" className="flex min-h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white py-1.5 pl-1.5 pr-2 transition-colors hover:bg-gray-50 active:scale-[0.98]">
          {user.avatarUrl ? <img src={user.avatarUrl} alt={`${user.name} avatar`} className="h-7 w-7 rounded-lg object-cover" /> : <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 text-xs font-semibold text-white">{initials(user.name)}</div>}
          <div className="hidden text-left sm:block"><div className="max-w-28 truncate text-xs font-semibold text-ink">{user.name}</div><div className="max-w-28 truncate text-[10px] text-ink-soft">{user.username ? `@${user.username}` : user.email}</div></div>
          <ChevronDown className="hidden h-3.5 w-3.5 text-gray-400 sm:block" />
        </Link>
      </div>
    </header>
  );
}
