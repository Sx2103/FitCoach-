"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useTheme } from "@/components/ThemeProvider";

const FEATURES = [
  { icon: "🥗", title: "Personal nutrition", desc: "Day-wise meals, macros & portions tailored to your goal and diet." },
  { icon: "🏋️", title: "Smart workouts", desc: "Gym or home plans with sets, reps, videos and calorie estimates." },
  { icon: "🤖", title: "AI coach 24/7", desc: "Ask anything — nutrition, training, recovery, motivation." },
  { icon: "📈", title: "Adaptive plans", desc: "Edit a meal or miss a workout? Everything recalculates instantly." },
];

export default function LandingPage() {
  const { ready, user, data, register, login } = useStore();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!ready || !user) return;
    router.replace(data.profile ? "/dashboard" : "/onboarding");
  }, [ready, user, data.profile, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err =
      mode === "register"
        ? await register(name.trim() || email.split("@")[0], email.trim(), password)
        : await login(email.trim(), password);
    setBusy(false);
    if (err) setError(err);
  };

  if (!ready) return null;

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">⚡</span>
          FitCoach <span className="text-primary">AI</span>
        </div>
        <button
          onClick={toggle}
          className="rounded-xl border border-line bg-surface px-3 py-2 text-sm"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-8 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div className="anim-slide-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
            <span className="h-2 w-2 rounded-full bg-primary" /> Nutritionist + trainer + accountability partner
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">
            Your goals, planned <span className="text-primary">day by day.</span>
          </h1>
          <p className="mt-4 max-w-md text-base text-muted">
            Tell us your goal and timeline. Get a complete day-wise nutrition and workout plan
            that adapts every time life happens — with an AI coach beside you the whole way.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-line bg-surface p-4">
                <div className="text-2xl">{f.icon}</div>
                <p className="mt-2 text-sm font-semibold">{f.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="anim-slide-up lg:pt-6" style={{ animationDelay: "0.1s" }}>
          <form
            onSubmit={submit}
            className="mx-auto w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-black/5 sm:p-8"
          >
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-surface-2 p-1 text-sm font-medium">
              {(["register", "login"] as const).map((m2) => (
                <button
                  key={m2}
                  type="button"
                  onClick={() => { setMode(m2); setError(null); }}
                  className={`rounded-lg py-2 transition ${mode === m2 ? "bg-surface shadow font-semibold" : "text-muted"}`}
                >
                  {m2 === "register" ? "Create account" : "Sign in"}
                </button>
              ))}
            </div>

            {mode === "register" && (
              <label className="mb-4 block">
                <span className="mb-1 block text-xs font-semibold text-muted">Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex"
                  className="w-full rounded-xl border border-line bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </label>
            )}
            <label className="mb-4 block">
              <span className="mb-1 block text-xs font-semibold text-muted">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-line bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="mb-2 block">
              <span className="mb-1 block text-xs font-semibold text-muted">Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-line bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </label>

            {error && <p className="mt-2 text-sm font-medium text-danger">{error}</p>}

            <button
              disabled={busy}
              className="mt-5 w-full rounded-xl bg-primary py-3 text-sm font-bold text-white transition hover:bg-primary-strong disabled:opacity-60"
            >
              {busy ? "One sec…" : mode === "register" ? "Start free →" : "Sign in →"}
            </button>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
              Your data stays on this device. General fitness guidance only — consult a
              professional for medical conditions.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
