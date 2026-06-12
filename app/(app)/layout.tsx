"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useTheme } from "@/components/ThemeProvider";
import ChatWidget from "@/components/ChatWidget";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/plan", label: "My Plan", icon: "🗓️" },
  { href: "/progress", label: "Progress", icon: "🏆" },
  { href: "/profile", label: "Profile", icon: "⚙️" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { ready, user, data, logout, streak } = useStore();
  const { theme, toggle } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/");
    else if (!data.profile) router.replace("/onboarding");
  }, [ready, user, data.profile, router]);

  if (!ready || !user || !data.profile) return null;

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line p-5 md:flex">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">⚡</span>
          FitCoach <span className="text-primary">AI</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                pathname.startsWith(n.href)
                  ? "bg-primary/10 font-semibold text-primary-strong dark:text-primary"
                  : "text-muted hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm">
            <span className="text-lg">🔥</span>
            <div>
              <p className="font-bold leading-none">{streak} day{streak === 1 ? "" : "s"}</p>
              <p className="text-[11px] text-muted">current streak</p>
            </div>
          </div>
          <button onClick={toggle} className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-sm">
            {theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode"}
          </button>
          <button onClick={logout} className="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-sm text-muted hover:text-danger">
            ↩ Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-background/80 px-5 py-3 backdrop-blur md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2 font-extrabold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm text-white">⚡</span>
            FitCoach AI
          </Link>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-bold">🔥 {streak}</span>
            <button onClick={toggle} aria-label="Toggle theme" className="rounded-lg border border-line bg-surface px-2.5 py-1 text-sm">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-5 sm:px-6 md:pb-10">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface/90 backdrop-blur md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
              pathname.startsWith(n.href) ? "text-primary-strong dark:text-primary" : "text-muted"
            }`}
          >
            <span className="text-lg leading-none">{n.icon}</span>
            {n.label}
          </Link>
        ))}
      </nav>

      <ChatWidget />
    </div>
  );
}
