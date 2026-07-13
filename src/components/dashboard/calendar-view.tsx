"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, ChevronLeft, ChevronRight, Clock, Loader2, Plus, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORM_MAP } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import type { PlatformId } from "@/lib/platforms";

type CalendarPost = { id: string; caption: string; platforms: string[]; scheduledAt: string; status: string };
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const inputValue = (date: string) => new Date(date).toISOString().slice(0, 16);

export function CalendarView({ posts: initialPosts }: { posts: CalendarPost[] }) {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [posts, setPosts] = useState(initialPosts);
  const [selected, setSelected] = useState<CalendarPost | null>(null);
  const [when, setWhen] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const days = useMemo(() => {
    const values: (number | null)[] = Array.from({ length: firstDay }, (_, index) => daysInPrevMonth - firstDay + index + 1);
    values.push(...Array.from({ length: daysInMonth }, (_, index) => index + 1));
    while (values.length % 7) values.push(null);
    return values;
  }, [firstDay, daysInMonth, daysInPrevMonth]);

  const eventsFor = (day: number | null) => day === null ? [] : posts.filter((post) => {
    const date = new Date(post.scheduledAt);
    return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
  });

  const upcoming = posts.filter((post) => new Date(post.scheduledAt) > new Date()).slice(0, 6);
  const openPost = (post: CalendarPost) => { setSelected(post); setWhen(inputValue(post.scheduledAt)); setError(""); };

  const saveSchedule = async () => {
    if (!selected || !when) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/posts/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "scheduled", scheduledAt: new Date(when).toISOString() }),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Unable to update schedule.");
      const updated = { ...selected, scheduledAt: data.post.scheduledAt };
      setPosts((current) => current.map((post) => post.id === updated.id ? updated : post));
      setSelected(null);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight text-ink">Calendar</h1><p className="mt-1 text-sm text-ink-soft">Your live publishing schedule. Select a post to reschedule it.</p></div>
        <div className="flex w-full gap-2 sm:w-auto"><Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1))}>Today</Button><Link href="/dashboard/create" className="flex-1 sm:flex-none"><Button size="sm" className="w-full"><Plus className="h-4 w-4" />New Post</Button></Link></div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5"><div><h2 className="text-base font-semibold text-ink sm:text-lg">{monthNames[month]} {year}</h2><p className="mt-0.5 text-xs text-ink-soft sm:hidden">Swipe the calendar to view all days</p></div><div className="flex items-center gap-1"><Button variant="ghost" size="icon" onClick={() => setCurrentDate(new Date(year, month - 1, 1))} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setCurrentDate(new Date(year, month + 1, 1))} aria-label="Next month"><ChevronRight className="h-4 w-4" /></Button></div></div>
        <div className="overflow-x-auto overscroll-x-contain"><div className="min-w-[640px]"><div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/50">{weekDays.map((day) => <div key={day} className="p-3 text-center text-xs font-semibold uppercase tracking-wider text-ink-soft">{day}</div>)}</div><div className="grid grid-cols-7">{days.map((day, index) => {
          const isCurrent = day !== null && index >= firstDay && index < firstDay + daysInMonth;
          const events = isCurrent ? eventsFor(day) : [];
          const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          return <div key={index} className={cn("min-h-[102px] border-b border-r border-gray-100 p-2", (index + 1) % 7 === 0 && "border-r-0", !isCurrent && "bg-gray-50/30")}><div className="flex items-center justify-between"><span className={cn("grid h-6 w-6 place-items-center rounded-full text-xs font-medium", isToday ? "bg-brand-500 text-white" : isCurrent ? "text-ink" : "text-gray-300")}>{day}</span>{events.length > 0 && <span className="text-[10px] text-ink-soft">{events.length}</span>}</div><div className="mt-1 space-y-1">{events.slice(0, 2).map((post) => { const platformId = post.platforms[0] as PlatformId; const platform = PLATFORM_MAP[platformId]; return <button key={post.id} onClick={() => openPost(post)} title={post.caption} className="flex w-full items-center gap-1 rounded-md px-1.5 py-1 text-left text-[10px] transition-transform hover:scale-[1.02]" style={{ backgroundColor: platform?.bgColor ?? "#f3f4f6", color: platform?.color ?? "#111827" }}>{platform && <PlatformIcon platform={platformId} className="h-3 w-3 shrink-0" />}<span className="truncate font-medium">{new Date(post.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></button>; })}{events.length > 2 && <div className="px-1 text-[10px] text-ink-soft">+{events.length - 2} more</div>}</div></div>;
        })}</div></div></div>
      </Card>

      <section className="mt-6"><h2 className="mb-3 text-base font-semibold text-ink">Upcoming posts</h2>{upcoming.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((post) => { const platformId = post.platforms[0] as PlatformId; const platform = PLATFORM_MAP[platformId]; return <Card key={post.id} interactive className="cursor-pointer p-4" onClick={() => openPost(post)}><div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: platform?.bgColor, color: platform?.color }}>{platform && <PlatformIcon platform={platformId} className="h-5 w-5" />}</span><div className="min-w-0 flex-1"><div className="truncate text-sm font-medium text-ink">{post.caption}</div><div className="mt-1 flex items-center gap-1 text-xs text-ink-soft"><Clock className="h-3 w-3" />{new Date(post.scheduledAt).toLocaleString()}</div></div><Badge variant="brand">Scheduled</Badge></div></Card>; })}</div> : <Card className="p-8 text-center"><p className="text-sm font-medium text-ink">No upcoming posts</p><Link href="/dashboard/create" className="mt-3 inline-block"><Button size="sm">Schedule your first post</Button></Link></Card>}</section>

      {selected && <div className="fixed inset-0 z-50 grid place-items-end bg-black/35 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"><Card className="max-h-[90dvh] w-full overflow-y-auto rounded-b-none p-5 sm:max-w-md sm:rounded-2xl sm:p-6"><div className="flex items-start justify-between gap-4"><div><h2 className="text-lg font-semibold text-ink">Reschedule post</h2><p className="mt-1 line-clamp-2 text-sm text-ink-soft">{selected.caption}</p></div><button onClick={() => setSelected(null)} className="grid h-9 w-9 place-items-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-ink" aria-label="Close reschedule dialog"><X className="h-5 w-5" /></button></div><label className="mt-5 block text-sm font-semibold text-ink">Publish date & time<input type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none transition-all hover:border-gray-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10" /></label>{error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}<div className="mt-6 flex gap-2"><Button variant="secondary" className="flex-1" onClick={() => setSelected(null)}>Cancel</Button><Button className="flex-1" onClick={() => void saveSchedule()} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save schedule"}</Button></div></Card></div>}
    </div>
  );
}
