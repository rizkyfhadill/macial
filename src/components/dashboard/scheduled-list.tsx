"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, Clock, MoreHorizontal, PenSquare, Search, XCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { PlatformIcon } from "@/components/icons/platform-icons";
import { PLATFORM_MAP } from "@/lib/platforms";
import { formatDate } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/pagination";
import type { PlatformId } from "@/lib/platforms";

type Post = {
  id: string;
  caption: string;
  status: string;
  platforms: string[];
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
};

const statusConfig: Record<string, { label: string; variant: "success" | "warning" | "danger" | "brand" | "default"; icon: typeof Clock }> = {
  published: { label: "Published", variant: "success", icon: CheckCircle2 },
  scheduled: { label: "Scheduled", variant: "brand", icon: CalendarClock },
  draft: { label: "Draft", variant: "default", icon: Clock },
  failed: { label: "Failed", variant: "danger", icon: XCircle },
  queued: { label: "Queued", variant: "warning", icon: Clock },
};

const filters = [
  { label: "All", value: "" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
  { label: "Failed", value: "failed" },
];

const initialPagination: PaginationMeta = { page: 1, pageSize: 10, total: 0, totalPages: 1 };

export function ScheduledList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>(initialPagination);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput.trim()), 280);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const loadPosts = async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page) });
      if (filter) params.set("status", filter);
      if (search) params.set("q", search);
      try {
        const response = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
        const data = await response.json();
        if (!active) return;
        if (!response.ok) {
          setError(data.error || "Unable to load post history.");
          setPosts([]);
          return;
        }
        setPosts(data.posts ?? []);
        setPagination(data.pagination ?? initialPagination);
        if (data.pagination?.page && data.pagination.page !== page) setPage(data.pagination.page);
      } catch {
        if (active) setError("Network error. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadPosts();
    return () => { active = false; };
  }, [page, filter, search]);

  const selectFilter = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><h1 className="text-2xl font-bold tracking-tight text-ink">Post History</h1><p className="mt-1 text-sm text-ink-soft">Every draft, scheduled post, and published update from your workspace.</p></div>
        <Link href="/dashboard/create"><Button size="sm"><PenSquare className="h-4 w-4" />New Post</Button></Link>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">{filters.map((item) => <button key={item.label} onClick={() => selectFilter(item.value)} className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${filter === item.value ? "bg-ink text-white" : "border border-gray-200 bg-white text-ink-soft hover:bg-gray-50"}`}>{item.label}</button>)}</div>
        <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input placeholder="Search post history..." value={searchInput} onChange={(event) => { setSearchInput(event.target.value); setPage(1); }} className="pl-9" /></div>
      </div>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      <Card className="overflow-hidden">
        {loading ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-soft"><Loader2 className="h-4 w-4 animate-spin" />Loading post history…</div> : posts.length === 0 ? <div className="flex flex-col items-center justify-center py-16 text-center"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-gray-50"><PenSquare className="h-7 w-7 text-gray-400" /></div><p className="mt-4 text-sm font-medium text-ink">No posts found</p><p className="text-xs text-ink-soft">Try a different filter or create a new post.</p><Link href="/dashboard/create" className="mt-4"><Button size="sm"><PenSquare className="h-4 w-4" />Create Post</Button></Link></div> : <div className="divide-y divide-gray-100">{posts.map((post) => {
          const status = statusConfig[post.status] || statusConfig.draft;
          return <div key={post.id} className="surface-row group flex items-center gap-3 p-4 sm:gap-4"><div className="flex -space-x-1.5">{(post.platforms as PlatformId[]).slice(0, 4).map((platformId) => { const platform = PLATFORM_MAP[platformId]; return platform ? <span key={platformId} className="grid h-8 w-8 place-items-center rounded-lg border-2 border-white" style={{ backgroundColor: platform.bgColor, color: platform.color }}><PlatformIcon platform={platformId} className="h-4 w-4" /></span> : null; })}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{post.caption}</p><div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">{post.scheduledAt && <span className="flex items-center gap-1"><CalendarClock className="h-3 w-3" />{formatDate(post.scheduledAt)}</span>}{post.publishedAt && <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Published {formatDate(post.publishedAt)}</span>}{!post.scheduledAt && !post.publishedAt && <span>Created {formatDate(post.createdAt)}</span>}</div></div><Badge variant={status.variant} className="hidden sm:inline-flex"><status.icon className="h-3 w-3" />{status.label}</Badge><button className="text-gray-300 hover:text-ink" aria-label="Post options"><MoreHorizontal className="h-4 w-4" /></button></div>;
        })}</div>}
        {!loading && posts.length > 0 && <Pagination pagination={pagination} onPageChange={setPage} itemLabel="posts" />}
      </Card>
    </div>
  );
}
