import type { ReactNode } from "react";
import Link from "next/link";
import { BarChart3, CalendarDays, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-white lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-400 p-10 text-white lg:flex lg:flex-col xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" />
        <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 -right-24 h-[30rem] w-[30rem] rounded-full bg-brand-200/20 blur-3xl" />

        <Link href="/" className="relative z-10 w-fit">
          <Logo className="[&_span]:text-white" />
        </Link>

        <div className="relative z-10 my-auto max-w-lg py-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-brand-50 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-100" />
            Your personal social workspace
          </div>
          <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.08] tracking-tight xl:text-5xl">
            Publish with focus, not friction.
          </h1>
          <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-brand-50/85 xl:text-lg">
            Keep every post, schedule, asset and channel organized from one calm, powerful workspace.
          </p>

          <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {[
              { label: "Create", icon: Sparkles },
              { label: "Schedule", icon: CalendarDays },
              { label: "Analyze", icon: BarChart3 },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <item.icon className="h-4 w-4 text-brand-100" />
                <p className="mt-5 text-sm font-semibold text-white">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-brand-50/60">
          © {new Date().getFullYear()} Macial · Your content, in one place.
        </p>
      </aside>

      <main className="relative flex min-h-[100dvh] flex-col bg-white">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-brand-50/70 to-transparent lg:hidden" />
        <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7 lg:hidden">
          <Link href="/" aria-label="Back to Macial home">
            <Logo size="sm" />
          </Link>
          <Link href="/" className="rounded-lg px-2 py-1 text-xs font-medium text-ink-soft hover:text-ink">
            macial
          </Link>
        </header>

        <div className="relative z-10 flex flex-1 items-start justify-center px-5 pb-10 pt-10 sm:px-8 sm:pb-14 sm:pt-14 lg:items-center lg:overflow-y-auto lg:px-12 lg:py-12 xl:px-20">
          <div className="w-full max-w-[27rem]">{children}</div>
        </div>
      </main>
    </div>
  );
}
