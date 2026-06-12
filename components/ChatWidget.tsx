"use client";

import { useEffect, useRef, useState } from "react";
import { CoachContext } from "@/lib/coach";
import { daysBetween, todayISO } from "@/lib/engine";
import { getDayPlan } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { DIET_LABELS, GOAL_LABELS } from "@/lib/types";

const SUGGESTIONS = [
  "Why this calorie target?",
  "I can't do today's workout",
  "High-protein snack ideas",
  "I'm losing motivation",
];

export default function ChatWidget() {
  const { user, data, currentWeightKg, streak, pushChat } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [data.chat, open, thinking]);

  if (!user || !data.profile || !data.plan) return null;
  const profile = data.profile;
  const plan = data.plan;

  const buildContext = (): CoachContext => {
    const today = todayISO();
    const idx = Math.max(daysBetween(plan.startDate, today), 0);
    const day = getDayPlan(profile, plan, idx, currentWeightKg, data.overrides[today]);
    return {
      name: user.name.split(" ")[0],
      goal: GOAL_LABELS[profile.goal],
      diet: DIET_LABELS[profile.dietPreference],
      currentWeightKg,
      targetWeightKg: profile.targetWeightKg,
      timelineWeeks: profile.timelineWeeks,
      dailyCalories: plan.dailyCalories,
      tdee: plan.tdee,
      dailyDeltaKcal: plan.dailyDeltaKcal,
      proteinG: plan.macros.proteinG,
      carbsG: plan.macros.carbsG,
      fatG: plan.macros.fatG,
      hydrationMl: plan.hydrationMl,
      experience: profile.experience,
      gymAccess: profile.gymAccess,
      todayFocus: day.workout.focus,
      todayMeals: day.meals.map((m) => m.item.name),
      streak,
    };
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || thinking) return;
    setInput("");
    pushChat({ role: "user", content });
    setThinking(true);
    try {
      const messages = [...data.chat.slice(-10), { role: "user" as const, content }].map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages, context: buildContext() }),
      });
      const out = await res.json();
      pushChat({ role: "assistant", content: out.reply ?? "Sorry, I couldn't think of a reply — try again?" });
    } catch {
      pushChat({ role: "assistant", content: "I hit a connection issue — please try again in a moment." });
    } finally {
      setThinking(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open AI coach chat"
        className="fixed bottom-20 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-white shadow-xl shadow-accent/30 transition hover:scale-105 md:bottom-6 md:right-6"
      >
        {open ? "✕" : "🤖"}
      </button>

      {open && (
        <div className="anim-pop fixed bottom-36 right-4 z-50 flex h-[min(560px,70vh)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl md:bottom-24 md:right-6">
          <header className="flex items-center gap-3 border-b border-line bg-surface-2 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-lg text-white">🤖</span>
            <div>
              <p className="text-sm font-bold">FitCoach AI</p>
              <p className="text-[11px] text-muted">Nutrition · training · motivation</p>
            </div>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {data.chat.length === 0 && (
              <div className="rounded-2xl bg-surface-2 p-3 text-sm text-muted">
                👋 Hey {user.name.split(" ")[0]}! Ask me anything — or try one of these:
              </div>
            )}
            {data.chat.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user" ? "bg-accent text-white" : "bg-surface-2"
                  }`}
                >
                  {m.content.split(/\*\*(.+?)\*\*/g).map((part, j) => (j % 2 === 1 ? <b key={j}>{part}</b> : part))}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">
                  <span className="inline-flex gap-1">
                    <span className="animate-bounce">●</span>
                    <span className="animate-bounce" style={{ animationDelay: "0.12s" }}>●</span>
                    <span className="animate-bounce" style={{ animationDelay: "0.24s" }}>●</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {data.chat.length === 0 && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[11px] font-medium hover:border-accent">
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex gap-2 border-t border-line p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your coach…"
              className="min-w-0 flex-1 rounded-xl border border-line bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
            <button disabled={thinking || !input.trim()} className="shrink-0 rounded-xl bg-accent px-4 text-sm font-bold text-white disabled:opacity-50">
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
