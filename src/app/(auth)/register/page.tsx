"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, AlertCircle, Check, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthBackLink } from "@/components/auth/auth-back-link";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.26.82-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.3 1.23A11.5 11.5 0 0112 5.803c1.02.005 2.045.138 3.003.404 2.29-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.218.694.825.576C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });
  const password = watch("password");
  const passwordChecks = [
    { label: "8+ characters", ok: (password?.length ?? 0) >= 8 },
    { label: "A letter", ok: /[a-zA-Z]/.test(password ?? "") },
    { label: "A number", ok: /\d/.test(password ?? "") },
  ];

  const onSubmit = async (values: RegisterValues) => {
    setLoading(true);
    setServerError(null);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.name, email: values.email, password: values.password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setServerError(data.error || "Unable to create your account.");
        return;
      }
      router.replace(`/login?registered=1&email=${encodeURIComponent(values.email)}`);
      router.refresh();
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <AuthBackLink href="/login">Back to login</AuthBackLink>
      <div className="mt-6 sm:mt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">Personal workspace</p>
        <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-ink sm:text-[2rem]">Create your account</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">Set up your Macial workspace and keep all your social content in one place.</p>
      </div>

      <div className="mt-7 rounded-3xl border border-gray-200 bg-white p-5 shadow-card sm:p-6">
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" className="w-full" type="button" onClick={() => { window.location.href = "/api/auth/oauth/google?mode=register"; }}><GoogleIcon />Google</Button>
          <Button variant="secondary" className="w-full" type="button" onClick={() => { window.location.href = "/api/auth/oauth/github?mode=register"; }}><GitHubIcon />GitHub</Button>
        </div>

        <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-gray-200" /><span className="whitespace-nowrap text-xs text-ink-soft">or use email</span><div className="h-px flex-1 bg-gray-200" /></div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <div className="relative"><User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="name" placeholder="Alex Morgan" className="pl-10" autoComplete="name" {...register("name")} /></div>
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="email" type="email" placeholder="you@example.com" className="pl-10" autoComplete="email" {...register("email")} /></div>
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="password" type={showPassword ? "text" : "password"} placeholder="Create a password" className="pl-10 pr-10" autoComplete="new-password" {...register("password")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-ink" aria-label="Toggle password visibility">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            {password && <div className="flex flex-wrap gap-x-3 gap-y-1.5 pt-1">{passwordChecks.map((item) => <span key={item.label} className={`flex items-center gap-1 text-[11px] ${item.ok ? "text-emerald-600" : "text-gray-400"}`}><Check className="h-3 w-3" />{item.label}</span>)}</div>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input id="confirmPassword" type={showPassword ? "text" : "password"} placeholder="Repeat your password" className="pl-10" autoComplete="new-password" {...register("confirmPassword")} /></div>
            {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>}
          </div>
          {serverError && <div className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-600"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{serverError}</div>}
          <Button type="submit" size="lg" className="mt-2 w-full" disabled={loading}>{loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : <>Create account <ArrowRight className="h-4 w-4" /></>}</Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-ink-soft">Already have an account? <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700 hover:underline">Sign in</Link></p>
    </section>
  );
}
