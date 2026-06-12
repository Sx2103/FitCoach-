"use client";

import { useMemo } from "react";
import { BADGE_DEFS } from "@/lib/badges";
import { addDays, daysBetween, goalCompletionPct, todayISO } from "@/lib/engine";
import { getDayPlan } from "@/lib/planner";
import { useStore } from "@/lib/store";

export default function ProgressPage() {
  const { data, currentWeightKg, streak, fireConfetti } = useStore();
  const profile = data.profile!;
  const plan = data.plan!;
  const today = todayISO();
  const dayIndex = Math.max(daysBetween(plan.startDate, today), 0);
  const goalPct = goalCompletionPct(profile.startWeightKg, profile.targetWeightKg, currentWeightKg);

  const earnedIds = new Set(data.badges.map((b) => b.id));

  const habits = useMemo(() => {
    const days: { date: string; meals: boolean; workout: boolean; water: boolean; weighed: boolean }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = addDays(today, -i);
      const l = data.logs[d];
      days.push({
        date: d,
        meals: !!l && l.mealsEaten.length >= profile.mealsPerDay,
        workout: !!l?.workoutDone,
        water: !!l && l.waterMl >= plan.hydrationMl,
        weighed: !!l?.weightKg,
      });
    }
    return days;
  }, [data.logs, today, profile.mealsPerDay, plan.hydrationMl]);

  const weekly = useMemo(() => {
    let eaten = 0, eatenDays = 0, burned = 0, workouts = 0, planned = 0;
    const weekAgoWeight = [...data.weighIns].reverse().find((w) => daysBetween(w.date, today) >= 6)?.weightKg;
    for (let i = 0; i < 7; i++) {
      const d = addDays(today, -i);
      const idx = dayIndex - i;
      if (idx < 0) break;
      const l = data.logs[d];
      if (l?.caloriesEaten) { eaten += l.caloriesEaten; eatenDays++; }
      burned += l?.caloriesBurned ?? 0;
      const dp = getDayPlan(profile, plan, idx, currentWeightKg, data.overrides[d]);
      if (!dp.workout.isRest) {
        planned++;
        if (l?.workoutDone) workouts++;
      }
    }
    const avgEaten = eatenDays ? Math.round(eaten / eatenDays) : 0;
    const weightChange = weekAgoWeight !== undefined ? Math.round((currentWeightKg - weekAgoWeight) * 10) / 10 : null;
    return { avgEaten, burned, workouts, planned, weightChange };
  }, [data, today, dayIndex, profile, plan, currentWeightKg]);

  const review = useMemo(() => {
    const lines: string[] = [];
    if (weekly.avgEaten > 0) {
      const diff = weekly.avgEaten - plan.dailyCalories;
      lines.push(
        Math.abs(diff) <= plan.dailyCalories * 0.08
          ? `Your average intake (${weekly.avgEaten} kcal) is right on target. Excellent consistency.`
          : diff > 0
            ? `You averaged ${weekly.avgEaten} kcal — about ${diff} over target. Try pre-logging meals or swapping one snack for a lighter option.`
            : `You averaged ${weekly.avgEaten} kcal — under target. Make sure you're eating enough to protect muscle and energy.`
      );
    } else {
      lines.push("No meals logged this week yet — logging is the #1 predictor of results.");
    }
    if (weekly.planned > 0) {
      lines.push(
        weekly.workouts >= weekly.planned
          ? `All ${weekly.planned} planned workouts done. Outstanding! 💪`
          : `${weekly.workouts} of ${weekly.planned} planned workouts done. Even a shortened session keeps the habit alive.`
      );
    }
    if (weekly.weightChange !== null) {
      const expect = Math.round(((plan.dailyDeltaKcal * 7) / 7700) * 100) / 100;
      lines.push(
        `Weight change this week: ${weekly.weightChange > 0 ? "+" : ""}${weekly.weightChange} kg (plan expects ~${expect} kg/week). ` +
        (Math.sign(weekly.weightChange) === Math.sign(expect) || weekly.weightChange === 0
          ? "Trending the right way — the plan auto-recalibrates as you log."
          : "Off-trend weeks happen (water, sleep, stress). The plan has already adjusted your targets.")
      );
    } else {
      lines.push("Log a weigh-in to unlock weekly trend analysis and plan recalibration.");
    }
    return lines;
  }, [weekly, plan]);

  return (
    <div className="space-y-6">
      <header className="anim-slide-up">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Progress & Achievements</h1>
        <p className="mt-1 text-sm text-muted">Day {Math.min(dayIndex + 1, plan.durationDays)} of {plan.durationDays}</p>
      </header>

      {/* Goal banner */}
      <section className="anim-slide-up overflow-hidden rounded-3xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Goal completion</p>
            <p className="mt-1 text-3xl font-extrabold">{goalPct}%</p>
            <p className="text-sm text-muted">{profile.startWeightKg} kg → <b className="text-foreground">{currentWeightKg} kg</b> → {profile.targetWeightKg} kg</p>
          </div>
          <button onClick={fireConfetti} className="rounded-xl border border-line bg-surface-2 px-4 py-2 text-xs font-semibold">
            🎉 Celebrate anyway
          </button>
        </div>
        <div className="mt-4 h-4 overflow-hidden rounded-full bg-surface-2">
          <div className="progress-shimmer h-full rounded-full transition-all duration-1000" style={{ width: `${goalPct}%` }} />
        </div>
      </section>

      {/* Streak + weekly numbers */}
      <section className="anim-slide-up grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card icon="🔥" big={`${streak}`} label="day streak" />
        <Card icon="🍽️" big={`${weekly.avgEaten || "—"}`} label="avg kcal (7d)" />
        <Card icon="⚡" big={`${weekly.burned}`} label="kcal burned (7d)" />
        <Card icon="💪" big={`${weekly.workouts}/${weekly.planned}`} label="workouts (7d)" />
      </section>

      {/* Weekly review */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-bold">📋 Weekly review</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          {review.map((line, i) => (
            <li key={i} className="flex gap-2"><span className="text-primary">•</span><span>{line}</span></li>
          ))}
        </ul>
      </section>

      {/* Habit grid */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-bold">✅ Habit tracker — last 14 days</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-center text-xs">
            <thead>
              <tr className="text-muted">
                <th className="pb-2 text-left font-medium">Habit</th>
                {habits.map((h) => (
                  <th key={h.date} className="pb-2 font-normal">{h.date.slice(8)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {([
                ["All meals", "meals"],
                ["Workout", "workout"],
                ["Hydration", "water"],
                ["Weigh-in", "weighed"],
              ] as const).map(([label, key]) => (
                <tr key={key}>
                  <td className="py-1.5 text-left font-semibold">{label}</td>
                  {habits.map((h) => (
                    <td key={h.date}>
                      <span className={`mx-auto block h-4 w-4 rounded ${h[key] ? "bg-primary" : "bg-surface-2"}`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Badges */}
      <section className="anim-slide-up">
        <h2 className="text-lg font-bold">🏅 Badges ({data.badges.length}/{BADGE_DEFS.length})</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {BADGE_DEFS.map((b) => {
            const earned = earnedIds.has(b.id);
            const earnedBadge = data.badges.find((x) => x.id === b.id);
            return (
              <div
                key={b.id}
                className={`rounded-3xl border p-4 text-center transition ${
                  earned ? "border-primary/50 bg-primary/5" : "border-line bg-surface opacity-55 grayscale"
                }`}
              >
                <div className="text-3xl">{b.icon}</div>
                <p className="mt-2 text-sm font-bold">{b.name}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">{b.desc}</p>
                {earnedBadge?.earnedOn && <p className="mt-1 text-[10px] font-semibold text-primary">Earned {earnedBadge.earnedOn}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Weigh-in history */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-bold">⚖️ Weigh-in history</h2>
        {data.weighIns.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No weigh-ins yet — log one from the dashboard.</p>
        ) : (
          <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {[...data.weighIns].reverse().slice(0, 10).map((w, i, arr) => {
              const prev = arr[i + 1];
              const diff = prev ? Math.round((w.weightKg - prev.weightKg) * 10) / 10 : 0;
              return (
                <li key={w.date} className="flex justify-between rounded-xl bg-surface-2 px-3 py-2">
                  <span className="text-muted">{w.date}</span>
                  <span className="font-semibold">
                    {w.weightKg} kg{" "}
                    {prev && diff !== 0 && (
                      <span className={diff < 0 ? "text-primary" : "text-warn"}>({diff > 0 ? "+" : ""}{diff})</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Card({ icon, big, label }: { icon: string; big: string; label: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-4 text-center">
      <div className="text-2xl">{icon}</div>
      <p className="mt-1 text-2xl font-extrabold">{big}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}
