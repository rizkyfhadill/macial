"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthBackLink } from "@/components/auth/auth-back-link";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return setError("This reset link is invalid or missing.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error || "Unable to reset password.");
      setDone(true);
      window.setTimeout(() => router.replace("/login"), 1600);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <AuthBackLink href="/login">Back to login</AuthBackLink>
      <div className="mt-6 sm:mt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">Secure recovery</p>
        <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-ink sm:text-[2rem]">Choose a new password</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">Create a strong password you do not use anywhere else.</p>
      </div>

      <div className="mt-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-card sm:p-6">
        {done ? (
          <div className="py-3 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-7 w-7" /></div>
            <h2 className="mt-4 text-lg font-semibold text-ink">Password updated</h2>
            <p className="mt-2 text-sm text-ink-soft">Redirecting you to sign in…</p>
            <Link href="/login" className="mt-5 inline-block"><Button variant="secondary" size="sm">Go to login now</Button></Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="password" type={showPassword ? "text" : "password"} placeholder="Create a new password" className="pl-10 pr-10" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" required /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-ink" aria-label="Toggle password visibility">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm new password</Label>
              <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="confirm" type={showPassword ? "text" : "password"} placeholder="Repeat your new password" className="pl-10" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" required /></div>
            </div>
            {error && <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-600"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
            <Button type="submit" size="lg" className="mt-2 w-full" disabled={loading}>{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating password…</> : <>Update password <ArrowRight className="h-4 w-4" /></>}</Button>
          </form>
        )}
      </div>
    </section>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="text-sm text-ink-soft">Loading secure reset form…</div>}><ResetPasswordForm /></Suspense>;
}
