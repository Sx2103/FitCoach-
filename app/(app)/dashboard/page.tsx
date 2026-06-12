"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalorieBars, ProgressBar, Ring, WeightChart } from "@/components/charts";
import {
  addDays,
  daysBetween,
  goalCompletionPct,
  projectedWeight,
  todayISO,
} from "@/lib/engine";
import { getDayPlan } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { GOAL_LABELS } from "@/lib/types";

const INSIGHTS = [
  "Small daily wins compound into massive yearly change.",
  "You don't need motivation every day — you need a plan. You have one.",
  "Discipline is choosing what you want most over what you want now.",
  "The plan adapts to you. Just keep showing up.",
  "Progress isn't linear. Averages over weeks tell the real story.",
  "Every meal logged is a data point working for you.",
  "Strong is built one rep at a time.",
];

export default function DashboardPage() {
  const { user, data, currentWeightKg, streak, logFor, addWater, logWeight, setWorkoutDone, toggleMeal } = useStore();
  const [weightInput, setWeightInput] = useState("");
  const today = todayISO();

  const profile = data.profile!;
  const plan = data.plan!;
  const dayIndex = Math.max(daysBetween(plan.startDate, today), 0);
  const day = useMemo(
    () => getDayPlan(profile, plan, dayIndex, currentWeightKg, data.overrides[today]),
    [profile, plan, dayIndex, currentWeightKg, data.overrides, today]
  );
  const log = logFor(today);

  const eatenPct = Math.min((log.caloriesEaten / plan.dailyCalories) * 100, 100);
  const goalPct = goalCompletionPct(profile.startWeightKg, profile.targetWeightKg, currentWeightKg);

  const projection = useMemo(() => {
    const pts: { date: string; weightKg: number }[] = [];
    const step = Math.max(Math.floor(plan.durationDays / 12), 1);
    for (let i = dayIndex; i <= plan.durationDays; i += step) {
      pts.push({ date: addDays(plan.startDate, i), weightKg: projectedWeight(currentWeightKg, plan.dailyDeltaKcal, i - dayIndex) });
    }
    return pts;
  }, [plan, dayIndex, currentWeightKg]);

  const last7 = useMemo(() => {
    const out: { date: string; eaten: number; burned: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(today, -i);
      const l = data.logs[d];
      out.push({ date: d, eaten: l?.caloriesEaten ?? 0, burned: l?.caloriesBurned ?? 0 });
    }
    return out;
  }, [data.logs, today]);

  const adherence = useMemo(() => {
    const since = Math.min(dayIndex + 1, 14);
    let mealsHit = 0, workoutsDone = 0, workoutsPlanned = 0, kcalDays = 0, kcalOk = 0;
    for (let i = 0; i < since; i++) {
      const d = addDays(today, -i);
      const idx = dayIndex - i;
      if (idx < 0) break;
      const l = data.logs[d];
      const dp = getDayPlan(profile, plan, idx, currentWeightKg, data.overrides[d]);
      if (!dp.workout.isRest) {
        workoutsPlanned++;
        if (l?.workoutDone) workoutsDone++;
      }
      if (l && l.mealsEaten.length >= profile.mealsPerDay) mealsHit++;
      if (l && l.caloriesEaten > 0) {
        kcalDays++;
        if (Math.abs(l.caloriesEaten - plan.dailyCalories) <= plan.dailyCalories * 0.1) kcalOk++;
      }
    }
    return {
      meals: Math.round((mealsHit / Math.max(since, 1)) * 100),
      workouts: workoutsPlanned ? Math.round((workoutsDone / workoutsPlanned) * 100) : 100,
      kcal: kcalDays ? Math.round((kcalOk / kcalDays) * 100) : 0,
    };
  }, [data.logs, data.overrides, dayIndex, today, profile, plan, currentWeightKg]);

  const macroPct = (eaten: number, target: number) => (target > 0 ? Math.min(Math.round((eaten / target) * 100), 999) : 0);
  const eatenMacros = useMemo(() => {
    let p = 0, c = 0, f = 0;
    for (const meal of day.meals) {
      if (log.mealsEaten.includes(meal.slot)) {
        p += meal.proteinG; c += meal.carbsG; f += meal.fatG;
      }
    }
    return { p, c, f };
  }, [day.meals, log.mealsEaten]);

  const submitWeight = () => {
    const w = parseFloat(weightInput);
    if (!isNaN(w) && w > 25 && w < 350) {
      logWeight(w);
      setWeightInput("");
    }
  };

  const remainingDays = Math.max(plan.durationDays - dayIndex, 0);

  return (
    <div className="space-y-6">
      <section className="anim-slide-up">
        <p className="text-sm text-muted">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
          Hey {user!.name.split(" ")[0]} 👋
        </h1>
        <p className="mt-2 rounded-2xl border border-line bg-surface p-3 text-sm text-muted">
          💡 <span className="italic">{INSIGHTS[dayIndex % INSIGHTS.length]}</span>
        </p>
      </section>

      {/* Today hero */}
      <section className="anim-slide-up grid gap-4 lg:grid-cols-3" style={{ animationDelay: "0.05s" }}>
        <div className="rounded-3xl border border-line bg-surface p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">Today&apos;s calories</h2>
            <span className="text-xs text-muted">
              Target {plan.dailyCalories} kcal · {plan.dailyDeltaKcal <= 0 ? `${Math.abs(plan.dailyDeltaKcal)} deficit` : `+${plan.dailyDeltaKcal} surplus`}
            </span>
          </div>
          <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
            <Ring pct={eatenPct} size={150} stroke={13}>
              <p className="text-2xl font-extrabold">{log.caloriesEaten}</p>
              <p className="text-[11px] text-muted">of {plan.dailyCalories} kcal</p>
            </Ring>
            <div className="w-full flex-1 space-y-4">
              <ProgressBar label="Eaten" sub={`${log.caloriesEaten} / ${plan.dailyCalories} kcal`} value={log.caloriesEaten} max={plan.dailyCalories} />
              <ProgressBar label="Burned (workout)" sub={`${log.caloriesBurned} kcal`} value={log.caloriesBurned} max={Math.max(day.workout.totalKcal, 1)} color="var(--accent)" />
              <ProgressBar label="Water" sub={`${log.waterMl} / ${plan.hydrationMl} ml`} value={log.waterMl} max={plan.hydrationMl} color="#38bdf8" />
              <div className="flex gap-2">
                <button onClick={() => addWater(today, 250)} className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold">+ 250ml 💧</button>
                <button onClick={() => addWater(today, 500)} className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold">+ 500ml 🥤</button>
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { name: "Protein", eaten: eatenMacros.p, target: plan.macros.proteinG, color: "var(--primary)" },
              { name: "Carbs", eaten: eatenMacros.c, target: plan.macros.carbsG, color: "var(--accent)" },
              { name: "Fat", eaten: eatenMacros.f, target: plan.macros.fatG, color: "var(--warn)" },
            ].map((mac) => (
              <div key={mac.name} className="flex flex-col items-center rounded-2xl bg-surface-2 p-3">
                <Ring pct={macroPct(mac.eaten, mac.target)} size={64} stroke={6} color={mac.color}>
                  <span className="text-[10px] font-bold">{macroPct(mac.eaten, mac.target)}%</span>
                </Ring>
                <p className="mt-1 text-xs font-semibold">{mac.name}</p>
                <p className="text-[10px] text-muted">{mac.eaten} / {mac.target} g</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-line bg-surface p-5">
            <h2 className="font-bold">Goal progress</h2>
            <div className="mt-3 flex items-center gap-4">
              <Ring pct={goalPct} size={92} stroke={9} color="var(--accent)">
                <span className="text-lg font-extrabold">{goalPct}%</span>
              </Ring>
              <div className="text-sm">
                <p className="font-semibold">{currentWeightKg} kg</p>
                <p className="text-muted">→ {profile.targetWeightKg} kg goal</p>
                <p className="mt-1 text-xs text-muted">{remainingDays} days left · {GOAL_LABELS[profile.goal]}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder={`${currentWeightKg}`}
                inputMode="decimal"
                className="w-full min-w-0 rounded-xl border border-line bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button onClick={submitWeight} className="shrink-0 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white">
                Log kg
              </button>
            </div>
            <p className="mt-2 text-[11px] text-muted">Logging weight auto-recalibrates your remaining plan.</p>
          </div>

          <div className="rounded-3xl border border-line bg-surface p-5">
            <h2 className="font-bold">Today&apos;s workout</h2>
            {day.workout.isRest ? (
              <p className="mt-2 text-sm text-muted">😌 {day.workout.focus} — recovery matters. Light mobility recommended.</p>
            ) : (
              <>
                <p className="mt-2 text-sm">
                  <b>{day.workout.focus}</b> · {day.workout.exercises.length} exercises · ~{day.workout.totalMin} min · ~{day.workout.totalKcal} kcal
                </p>
                <div className="mt-3 flex gap-2">
                  <Link href="/plan" className="flex-1 rounded-xl border border-line bg-surface-2 px-3 py-2 text-center text-xs font-semibold">
                    View plan
                  </Link>
                  {!log.workoutDone && (
                    <button
                      onClick={() => setWorkoutDone(today, true, day.workout.totalKcal)}
                      className="flex-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white"
                    >
                      Mark done ✓
                    </button>
                  )}
                </div>
              </>
            )}
            {log.workoutDone && <p className="mt-2 text-xs font-semibold text-primary">✓ Completed — nice work!</p>}
          </div>
        </div>
      </section>

      {/* Quick meal check-off */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5" style={{ animationDelay: "0.1s" }}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Today&apos;s meals</h2>
          <Link href="/plan" className="text-xs font-semibold text-primary">Full plan →</Link>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {day.meals.map((meal) => {
            const eaten = log.mealsEaten.includes(meal.slot);
            return (
              <button
                key={meal.slot}
                onClick={() => toggleMeal(today, meal.slot, meal.kcal)}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                  eaten ? "border-primary/60 bg-primary/10" : "border-line bg-surface-2 hover:border-primary/40"
                }`}
              >
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${eaten ? "border-primary bg-primary text-white" : "border-line"}`}>
                  {eaten ? "✓" : ""}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{meal.item.name}</span>
                  <span className="block text-xs text-muted">{meal.slotLabel} · {meal.time} · {meal.kcal} kcal</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Charts */}
      <section className="anim-slide-up grid gap-4 lg:grid-cols-2" style={{ animationDelay: "0.15s" }}>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-bold">Weight trend</h2>
          <p className="text-xs text-muted">Solid: logged · dotted: projection at current plan</p>
          <div className="mt-3">
            <WeightChart points={data.weighIns} projection={projection} targetKg={profile.targetWeightKg} />
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="font-bold">Intake vs target — last 7 days</h2>
          <p className="text-xs text-muted">Green: on track · amber: over target</p>
          <div className="mt-3">
            <CalorieBars days={last7} target={plan.dailyCalories} />
          </div>
        </div>
      </section>

      {/* Adherence */}
      <section className="anim-slide-up grid grid-cols-2 gap-3 sm:grid-cols-4" style={{ animationDelay: "0.2s" }}>
        <AdherenceCard label="Calorie adherence" pct={adherence.kcal} icon="🎯" note="days within ±10%" />
        <AdherenceCard label="Meal adherence" pct={adherence.meals} icon="🍽️" note="all meals logged" />
        <AdherenceCard label="Workout adherence" pct={adherence.workouts} icon="💪" note="planned sessions done" />
        <AdherenceCard label="Streak" pct={Math.min(streak * 10, 100)} icon="🔥" note={`${streak} active day${streak === 1 ? "" : "s"}`} raw={`${streak}`} />
      </section>
    </div>
  );
}

function AdherenceCard({ label, pct, icon, note, raw }: { label: string; pct: number; icon: string; note: string; raw?: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <span className="text-xl">{icon}</span>
        <span className="text-lg font-extrabold">{raw ?? `${pct}%`}</span>
      </div>
      <p className="mt-2 text-xs font-semibold">{label}</p>
      <p className="text-[10px] text-muted">{note}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
    </div>
  );
}
