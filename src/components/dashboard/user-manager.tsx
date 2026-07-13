"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Pencil, Search, ShieldCheck, Trash2, UserCog, UserRound, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { cn, initials } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/pagination";

type ManagedUser = {
  id: string;
  name: string;
  username: string | null;
  email: string;
  avatarUrl: string | null;
  role: "admin" | "user";
  createdAt: string;
};
type EditableUser = Pick<ManagedUser, "id" | "name" | "username" | "email" | "role">;
const initialPagination: PaginationMeta = { page: 1, pageSize: 10, total: 0, totalPages: 1 };

export function UserManager({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>(initialPagination);
  const [allTotal, setAllTotal] = useState(0);
  const [adminTotal, setAdminTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditableUser | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput.trim()), 280);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const loadUsers = async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page) });
      if (search) params.set("q", search);
      try {
        const response = await fetch(`/api/admin/users?${params.toString()}`, { cache: "no-store" });
        const data = await response.json();
        if (!active) return;
        if (!response.ok) {
          setError(data.error || "Unable to load users.");
          setUsers([]);
          return;
        }
        setUsers(data.users ?? []);
        setPagination(data.pagination ?? initialPagination);
        setAllTotal(data.allTotal ?? 0);
        setAdminTotal(data.adminTotal ?? 0);
        if (data.pagination?.page && data.pagination.page !== page) setPage(data.pagination.page);
      } catch {
        if (active) setError("Network error. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadUsers();
    return () => { active = false; };
  }, [page, search, refreshKey]);

  const refresh = () => setRefreshKey((value) => value + 1);

  const saveUser = async () => {
    if (!editing) return;
    setBusy(editing.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/users/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editing.name,
          username: editing.username || null,
          email: editing.email,
          role: editing.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Unable to update user.");
      setEditing(null);
      setMessage("User updated successfully.");
      refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const deleteUser = async (user: ManagedUser) => {
    if (!window.confirm(`Delete ${user.name}? This permanently removes their workspace data.`)) return;
    setBusy(user.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Unable to delete user.");
      setMessage("User deleted successfully.");
      refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-2xl font-bold tracking-tight text-ink">Users</h1><p className="mt-1 text-sm text-ink-soft">Manage user accounts and access roles for this workspace.</p></div>
        <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700"><ShieldCheck className="h-4 w-4" />{adminTotal} admin{adminTotal === 1 ? "" : "s"} · {allTotal} total users</div>
      </div>

      <Card className="mb-5 p-4"><div className="relative max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input value={searchInput} onChange={(event) => { setSearchInput(event.target.value); setPage(1); }} placeholder="Search name, username, email, or role..." className="pl-10" /></div></Card>
      {error && <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600"><AlertCircle className="h-4 w-4" />{error}</div>}
      {message && <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" />{message}</div>}

      <Card className="overflow-hidden">
        {loading ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-soft"><Loader2 className="h-4 w-4 animate-spin" />Loading users…</div> : users.length === 0 ? <div className="py-16 text-center"><UserCog className="mx-auto h-8 w-8 text-gray-300" /><p className="mt-3 text-sm font-medium text-ink">No users found</p><p className="mt-1 text-xs text-ink-soft">Try another search query.</p></div> : <div className="divide-y divide-gray-100">{users.map((user) => <div key={user.id} className="surface-row flex items-center gap-3 p-4"><div className="shrink-0">{user.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-10 w-10 rounded-xl object-cover" /> : <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-xs font-semibold text-white">{initials(user.name)}</div>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="truncate text-sm font-semibold text-ink">{user.name}</span>{user.id === currentUserId && <Badge variant="brand">You</Badge>}</div><p className="truncate text-xs text-ink-soft">{user.username ? `@${user.username} · ` : ""}{user.email}</p></div><div className="hidden text-xs text-ink-soft md:block">Joined {new Date(user.createdAt).toLocaleDateString()}</div><Badge variant={user.role === "admin" ? "brand" : "default"} className="hidden sm:inline-flex">{user.role === "admin" ? <ShieldCheck className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}{user.role}</Badge><div className="flex gap-1"><Button size="icon" variant="ghost" onClick={() => { setEditing({ id: user.id, name: user.name, username: user.username, email: user.email, role: user.role }); setError(""); }} aria-label={`Edit ${user.name}`}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" disabled={busy === user.id || user.id === currentUserId} className="text-red-600 hover:bg-red-50" onClick={() => void deleteUser(user)} aria-label={`Delete ${user.name}`}>{busy === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</Button></div></div>)}</div>}
        {!loading && users.length > 0 && <Pagination pagination={pagination} onPageChange={setPage} itemLabel="users" />}
      </Card>

      {editing && <div className="fixed inset-0 z-50 grid place-items-end bg-black/30 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"><Card className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold text-ink">Edit user</h2><p className="mt-1 text-sm text-ink-soft">Update account details and access role.</p></div><button onClick={() => setEditing(null)} className="text-gray-400 hover:text-ink" aria-label="Close edit dialog"><X className="h-5 w-5" /></button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="admin-name">Full name</Label><Input id="admin-name" value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="admin-username">Username</Label><Input id="admin-username" value={editing.username ?? ""} placeholder="Optional" onChange={(event) => setEditing({ ...editing, username: event.target.value || null })} /></div><div className="space-y-2 sm:col-span-2"><Label htmlFor="admin-email">Email</Label><Input id="admin-email" type="email" value={editing.email} onChange={(event) => setEditing({ ...editing, email: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="admin-role">Role</Label><select id="admin-role" value={editing.role} disabled={editing.id === currentUserId} onChange={(event) => setEditing({ ...editing, role: event.target.value as "admin" | "user" })} className={cn("h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20", editing.id === currentUserId && "cursor-not-allowed bg-gray-50 text-gray-400")}><option value="user">User</option><option value="admin">Admin</option></select>{editing.id === currentUserId && <p className="text-xs text-ink-soft">You cannot change your own admin role.</p>}</div></div><div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button><Button disabled={busy === editing.id} onClick={() => void saveUser()}>{busy === editing.id ? <><Loader2 className="h-4 w-4 animate-spin" />Saving…</> : "Save user"}</Button></div></Card></div>}
    </div>
  );
}
