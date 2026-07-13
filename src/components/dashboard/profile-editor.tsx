"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, Loader2, Mail, UserRound, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { initials } from "@/lib/utils";

type ProfileUser = {
  id: string;
  name: string;
  username: string | null;
  email: string;
  avatarUrl: string | null;
  timezone: string | null;
};

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxBytes = 2 * 1024 * 1024;

export function ProfileEditor({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState(user);
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username ?? "");
  const [email, setEmail] = useState(user.email);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(user.avatarUrl);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const notifyUserUpdate = () => {
    localStorage.setItem("macial-user-version", String(Date.now()));
    window.dispatchEvent(new Event("macial-user-updated"));
  };

  const selectAvatar = (file?: File) => {
    if (!file) return;
    setError("");
    if (!allowedImageTypes.includes(file.type)) {
      setError("Use a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > maxBytes) {
      setError("Avatar must be 2 MB or smaller.");
      return;
    }
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const saveProfile = async () => {
    setError("");
    setMessage("");
    if (name.trim().length < 2) return setError("Name must be at least 2 characters.");
    if (username && !/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
      return setError("Username must contain 3–30 letters, numbers, or underscores.");
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");

    setSaving(true);
    try {
      const accountResponse = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), username: username.trim() || null, email: email.trim() }),
      });
      const accountData = await accountResponse.json();
      if (!accountResponse.ok) throw new Error(accountData.error || "Unable to save profile.");

      let nextUser = accountData.user as ProfileUser;
      if (selectedFile) {
        const formData = new FormData();
        formData.append("avatar", selectedFile);
        const avatarResponse = await fetch("/api/account/avatar", { method: "POST", body: formData });
        const avatarData = await avatarResponse.json();
        if (!avatarResponse.ok) throw new Error(avatarData.error || "Unable to upload avatar.");
        nextUser = avatarData.user as ProfileUser;
        setSelectedFile(null);
        setPreview(nextUser.avatarUrl);
      }

      setProfile(nextUser);
      setName(nextUser.name);
      setUsername(nextUser.username ?? "");
      setEmail(nextUser.email);
      setMessage("Profile saved. Your updated avatar is now active everywhere.");
      notifyUserUpdate();
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Profile</h1>
        <p className="mt-1 text-sm text-ink-soft">Manage your personal identity across Macial.</p>
      </div>

      <Card className="p-6">
        <div className="flex flex-col gap-5 border-b border-gray-100 pb-6 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0">
            {preview ? (
              <img src={preview} alt="Avatar preview" className="h-24 w-24 rounded-3xl object-cover ring-4 ring-brand-50" />
            ) : (
              <div className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-brand-500 to-brand-600 text-2xl font-bold text-white ring-4 ring-brand-50">
                {initials(profile.name)}
              </div>
            )}
            <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-xl border-2 border-white bg-ink text-white shadow-soft hover:bg-gray-800" aria-label="Choose profile photo">
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Profile photo</h2>
            <p className="mt-1 text-sm text-ink-soft">Upload JPG, PNG, or WEBP. Maximum size 2 MB.</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={() => fileInputRef.current?.click()}>
              <Camera className="h-4 w-4" /> Choose photo
            </Button>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => selectAvatar(event.target.files?.[0])} />
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="profile-name">Full name</Label><div className="relative"><UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="profile-name" className="pl-10" value={name} onChange={(event) => setName(event.target.value)} /></div></div>
          <div className="space-y-2"><Label htmlFor="profile-username">Username</Label><div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">@</span><Input id="profile-username" className="pl-7" placeholder="your_username" value={username} onChange={(event) => setUsername(event.target.value.replace(/\s/g, ""))} /></div><p className="text-xs text-ink-soft">Letters, numbers, and underscores only.</p></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="profile-email">Email address</Label><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="profile-email" type="email" className="pl-10" value={email} onChange={(event) => setEmail(event.target.value)} /></div></div>
        </div>

        {error && <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
        {message && <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4 shrink-0" />{message}</div>}
        <div className="mt-6 flex justify-end"><Button size="lg" disabled={saving} onClick={() => void saveProfile()}>{saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving profile…</> : "Save profile"}</Button></div>
      </Card>
    </div>
  );
}
