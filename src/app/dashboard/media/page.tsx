"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Grid3x3, HardDrive, Image as ImageIcon, List, Loader2, Search, Star, Trash2, Upload, Video } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/pagination";

type MediaItem = {
  id: string;
  name: string;
  type: "image" | "video";
  size: number;
  folder: string | null;
  favorite: boolean | null;
  url: string;
  createdAt: string;
};

const initialPagination: PaginationMeta = { page: 1, pageSize: 10, total: 0, totalPages: 1 };
const formatSize = (size: number) => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / 1024 / 1024).toFixed(1)} MB`;

export default function MediaLibraryPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("All");
  const [folders, setFolders] = useState<string[]>([]);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(initialPagination);
  const [storageBytes, setStorageBytes] = useState(0);
  const [allTotal, setAllTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput.trim()), 280);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page) });
      if (search) params.set("q", search);
      if (folder !== "All") params.set("folder", folder);
      try {
        const response = await fetch(`/api/media?${params.toString()}`, { cache: "no-store" });
        const data = await response.json();
        if (!active) return;
        if (!response.ok) {
          setError(data.error || "Unable to load media.");
          setItems([]);
          return;
        }
        setItems(data.media ?? []);
        setFolders(data.folders ?? []);
        setStorageBytes(data.storageBytes ?? 0);
        setAllTotal(data.allTotal ?? 0);
        setPagination(data.pagination ?? initialPagination);
        if (data.pagination?.page && data.pagination.page !== page) setPage(data.pagination.page);
      } catch {
        if (active) setError("Network error. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [page, search, folder, refreshKey]);

  const availableFolders = useMemo(() => ["All", ...folders], [folders]);
  const refresh = (targetPage = page) => {
    setPage(targetPage);
    setRefreshKey((value) => value + 1);
  };

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder === "All" ? "root" : folder);
    try {
      const response = await fetch("/api/media", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Upload failed.");
      refresh(1);
    } catch {
      setError("Network error. Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const updateFavorite = async (item: MediaItem) => {
    const response = await fetch(`/api/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favorite: !item.favorite }),
    });
    const data = await response.json();
    if (!response.ok) return setError(data.error || "Unable to update favorite.");
    setItems((current) => current.map((entry) => entry.id === item.id ? data.media : entry));
  };

  const remove = async (id: string) => {
    const response = await fetch(`/api/media/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) return setError(data.error || "Unable to delete media.");
    refresh();
  };

  const chooseFolder = (nextFolder: string) => {
    setFolder(nextFolder);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><h1 className="text-2xl font-bold tracking-tight text-ink">Media Library</h1><p className="mt-1 text-sm text-ink-soft">Upload and organize reusable image and video assets.</p></div>
        <input ref={inputRef} type="file" accept="image/*,video/*" className="hidden" onChange={(event) => void upload(event.target.files?.[0])} />
        <Button size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>{uploading ? <><Loader2 className="h-4 w-4 animate-spin" />Uploading…</> : <><Upload className="h-4 w-4" />Upload</>}</Button>
      </div>

      <Card className="mb-6 p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><HardDrive className="h-5 w-5" /></div><div><div className="text-sm font-semibold text-ink">Storage Usage</div><div className="text-xs text-ink-soft">{formatSize(storageBytes)} stored across {allTotal} media asset{allTotal === 1 ? "" : "s"}</div></div></div></Card>

      {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">{availableFolders.map((entry) => <button key={entry} onClick={() => chooseFolder(entry)} className={cn("rounded-lg px-3 py-1.5 text-xs font-medium transition-colors", folder === entry ? "bg-ink text-white" : "border border-gray-200 bg-white text-ink-soft hover:bg-gray-50")}>{entry}</button>)}</div>
        <div className="flex items-center gap-2"><div className="relative w-full sm:w-64"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input placeholder="Search media..." value={searchInput} onChange={(event) => { setSearchInput(event.target.value); setPage(1); }} className="pl-9" /></div><div className="flex rounded-lg border border-gray-200 bg-white p-0.5"><button onClick={() => setView("grid")} className={cn("grid h-8 w-8 place-items-center rounded-md", view === "grid" ? "bg-brand-50 text-brand-600" : "text-gray-400")} aria-label="Grid view"><Grid3x3 className="h-4 w-4" /></button><button onClick={() => setView("list")} className={cn("grid h-8 w-8 place-items-center rounded-md", view === "list" ? "bg-brand-50 text-brand-600" : "text-gray-400")} aria-label="List view"><List className="h-4 w-4" /></button></div></div>
      </div>

      {loading ? <Card className="flex h-56 items-center justify-center gap-2 text-sm text-ink-soft"><Loader2 className="h-4 w-4 animate-spin" />Loading media…</Card> : items.length === 0 ? <Card className="flex flex-col items-center justify-center py-16 text-center"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-gray-50"><ImageIcon className="h-7 w-7 text-gray-400" /></div><p className="mt-4 text-sm font-medium text-ink">No media found</p><p className="text-xs text-ink-soft">Upload an image or video, or adjust your filters.</p></Card> : view === "grid" ? <><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{items.map((item) => <Card key={item.id} interactive className="group overflow-hidden"><div className="relative aspect-square bg-gray-100">{item.type === "image" ? <img src={item.url} alt={item.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center bg-gradient-to-br from-violet-500 to-brand-600 text-white"><Video className="h-9 w-9" /></div>}<div className="absolute left-2 top-2"><Badge variant="default" className="bg-white/90">{item.type}</Badge></div><button onClick={() => void updateFavorite(item)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg bg-white/90" aria-label="Toggle favorite"><Star className={cn("h-3.5 w-3.5", item.favorite ? "fill-amber-400 text-amber-400" : "text-gray-400")} /></button></div><div className="flex items-center gap-2 p-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{item.name}</p><p className="text-xs text-ink-soft">{item.folder || "root"} · {formatSize(item.size)}</p></div><button onClick={() => void remove(item.id)} className="text-gray-300 hover:text-red-600" aria-label="Delete media"><Trash2 className="h-4 w-4" /></button></div></Card>)}</div><Pagination pagination={pagination} onPageChange={setPage} itemLabel="media assets" className="mt-4 rounded-2xl border border-gray-200 bg-white" /></> : <Card className="overflow-hidden"><div className="divide-y divide-gray-100">{items.map((item) => <div key={item.id} className="surface-row flex items-center gap-4 p-4"><div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-gray-100">{item.type === "image" ? <img src={item.url} alt="" className="h-full w-full object-cover" /> : <Video className="h-5 w-5 text-brand-600" />}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{item.name}</p><p className="text-xs text-ink-soft">{item.folder || "root"} · {formatSize(item.size)}</p></div><Badge variant="default">{item.type}</Badge><button onClick={() => void updateFavorite(item)} aria-label="Toggle favorite"><Star className={cn("h-4 w-4", item.favorite ? "fill-amber-400 text-amber-400" : "text-gray-300")} /></button><button onClick={() => void remove(item.id)} className="text-gray-300 hover:text-red-600" aria-label="Delete media"><Trash2 className="h-4 w-4" /></button></div>)}</div><Pagination pagination={pagination} onPageChange={setPage} itemLabel="media assets" /></Card>}
    </div>
  );
}
