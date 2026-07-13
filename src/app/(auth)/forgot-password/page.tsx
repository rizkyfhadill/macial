"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Copy, Loader2, Mail, AlertCircle } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthBackLink } from "@/components/auth/auth-back-link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to send a reset link.");
        return;
      }
      setResetUrl(data.resetUrl ?? null);
      setSent(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyResetLink = async () => {
    if (!resetUrl) return;
    await navigator.clipboard.writeText(resetUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section>
      <AuthBackLink href="/login">Back to login</AuthBackLink>
      <div className="mt-6 sm:mt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">Password recovery</p>
        <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-ink sm:text-[2rem]">Reset your password</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">Enter your account email and we&apos;ll help you securely get back into Macial.</p>
      </div>

      <div className="mt-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-card sm:p-6">
        {sent ? (
          <div className="text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-7 w-7" /></div>
            <h2 className="mt-4 text-lg font-semibold text-ink">Check your email</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">If an account exists for <span className="font-medium text-ink">{email}</span>, a password reset link is on its way.</p>
            {resetUrl && (
              <div className="mt-5 rounded-2xl border border-brand-200 bg-brand-50/50 p-4 text-left">
                <p className="text-xs font-semibold text-brand-700">Development reset link</p>
                <a href={resetUrl} className="mt-2 block break-all text-xs leading-relaxed text-brand-700 hover:underline">{resetUrl}</a>
                <Button type="button" size="sm" variant="secondary" className="mt-3" onClick={() => void copyResetLink()}><Copy className="h-3.5 w-3.5" />{copied ? "Copied" : "Copy link"}</Button>
              </div>
            )}
            <Link href="/login" className="mt-6 inline-block"><Button variant="secondary">Back to login</Button></Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="email" type="email" placeholder="you@example.com" className="pl-10" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></div>
            </div>
            {error && <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-600"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}
            <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending link…</> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}</Button>
          </form>
        )}
      </div>
    </section>
  );
}
