"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, ChevronDown, LayoutDashboard, UserRound, LogOut } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn, initials } from "@/lib/utils";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Integrations", href: "#integrations" },
  { label: "FAQ", href: "#faq" },
  { label: "Blog", href: "/blog" },
];

type NavUser = { id: string; name: string; username?: string | null; email: string; avatarUrl?: string | null };

function Avatar({ user, size = "md" }: { user: NavUser; size?: "sm" | "md" }) {
  const dimension = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  return user.avatarUrl ? (
    <img src={user.avatarUrl} alt={`${user.name} avatar`} className={`${dimension} rounded-xl object-cover`} />
  ) : (
    <span className={`grid ${dimension} place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-xs font-semibold text-white`}>
      {initials(user.name)}
    </span>
  );
}

export function Navbar({ initialUser = null }: { initialUser?: NavUser | null }) {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(initialUser);

  const syncUser = async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await response.json();
      setUser(response.ok ? data.user : null);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    void syncUser();
    const onScroll = () => setScrolled(window.scrollY > 12);
    const closeDropdown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setProfileOpen(false);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "macial-auth-version" || event.key === "macial-user-version") void syncUser();
    };
    const onUserUpdated = () => void syncUser();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("focus", onUserUpdated);
    window.addEventListener("storage", onStorage);
    window.addEventListener("macial-user-updated", onUserUpdated);
    document.addEventListener("mousedown", closeDropdown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("focus", onUserUpdated);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("macial-user-updated", onUserUpdated);
      document.removeEventListener("mousedown", closeDropdown);
    };
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setProfileOpen(false);
    localStorage.setItem("macial-auth-version", String(Date.now()));
    window.dispatchEvent(new Event("macial-user-updated"));
    router.replace("/");
    router.refresh();
  };

  const accountLinks = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ];

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "py-3" : "py-5")}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className={cn("flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300", scrolled ? "glass border border-gray-200/70 shadow-soft" : "border border-transparent")}>
          <Link href="/" className="shrink-0"><Logo /></Link>
          <div className="hidden items-center gap-1 lg:flex">{navLinks.map((link) => <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-gray-100 hover:text-ink">{link.label}</Link>)}</div>
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <div ref={dropdownRef} className="relative">
                <button onClick={() => setProfileOpen((value) => !value)} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white py-1 pl-1 pr-2 text-left shadow-sm transition-colors hover:bg-gray-50" aria-expanded={profileOpen} aria-label="Open profile menu">
                  <Avatar user={user} size="sm" />
                  <span className="max-w-28 truncate text-xs font-semibold text-ink">{user.name}</span>
                  <ChevronDown className={cn("h-3.5 w-3.5 text-gray-400 transition-transform", profileOpen && "rotate-180")} />
                </button>
                <AnimatePresence>{profileOpen && <motion.div initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-gray-200 bg-white p-1.5 shadow-card"><div className="border-b border-gray-100 px-3 py-2"><p className="truncate text-sm font-semibold text-ink">{user.name}</p><p className="truncate text-xs text-ink-soft">{user.email}</p></div>{accountLinks.map((item) => <Link key={item.href} href={item.href} onClick={() => setProfileOpen(false)} className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-gray-50 hover:text-ink"><item.icon className="h-4 w-4" />{item.label}</Link>)}<button onClick={() => void logout()} className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"><LogOut className="h-4 w-4" />Logout</button></motion.div>}</AnimatePresence>
              </div>
            ) : (
              <><Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link><Link href="/register"><Button size="sm" className="group">Sign Up<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></Button></Link></>
            )}
          </div>
          <button className="grid h-11 w-11 place-items-center rounded-xl border border-gray-200 bg-white/80 transition-colors hover:bg-white lg:hidden" onClick={() => setMobileOpen((value) => !value)} aria-label="Toggle menu">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </nav>
        <AnimatePresence>{mobileOpen && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mt-2 rounded-2xl border border-gray-200 bg-white p-4 shadow-card lg:hidden"><div className="flex flex-col gap-1">{navLinks.map((link) => <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-gray-50">{link.label}</Link>)}{user ? <><div className="my-2 border-t border-gray-100" />{accountLinks.map((item) => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink"><item.icon className="h-4 w-4" />{item.label}</Link>)}<button onClick={() => void logout()} className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"><LogOut className="h-4 w-4" />Logout</button></> : <div className="mt-2 grid grid-cols-2 gap-2"><Link href="/login" onClick={() => setMobileOpen(false)}><Button variant="secondary" size="sm" className="w-full">Login</Button></Link><Link href="/register" onClick={() => setMobileOpen(false)}><Button size="sm" className="w-full">Sign Up</Button></Link></div>}</div></motion.div>}</AnimatePresence>
      </div>
    </header>
  );
}
