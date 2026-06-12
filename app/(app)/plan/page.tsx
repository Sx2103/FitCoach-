"use client";

import { useMemo, useState } from "react";
import { daysBetween, todayISO, addDays } from "@/lib/engine";
import { exerciseSearchUrl } from "@/lib/data/exercises";
import { mealAlternatives, getDayPlan } from "@/lib/planner";
import { mealSearchUrl, recipeSearchUrl } from "@/lib/data/meals";
import { useStore } from "@/lib/store";
import { PlannedMeal } from "@/lib/types";

export default function PlanPage() {
  const { data, currentWeightKg, setOverride, logFor, toggleMeal, setWorkoutDone, pushToast } = useStore();
  const profile = data.profile!;
  const plan = data.plan!;
  const today = todayISO();
  const todayIdx = Math.min(Math.max(daysBetween(plan.startDate, today), 0), plan.durationDays - 1);
  const [dayIndex, setDayIndex] = useState(todayIdx);
  const [swapping, setSwapping] = useState<string | null>(null);
  const [showVariations, setShowVariations] = useState<string | null>(null);

  const date = addDays(plan.startDate, dayIndex);
  const day = useMemo(
    () => getDayPlan(profile, plan, dayIndex, currentWeightKg, data.overrides[date]),
    [profile, plan, dayIndex, currentWeightKg, data.overrides, date]
  );
  const log = logFor(date);
  const isToday = date === today;

  const week = Math.floor(dayIndex / 7) + 1;
  const kcalDiff = day.totalKcal - plan.dailyCalories;

  const supplements = useMemo(() => {
    const list: { name: string; why: string }[] = [];
    if (profile.goal !== "maintenance")
      list.push({ name: profile.dietPreference === "vegan" ? "Plant protein powder" : "Whey protein", why: "Makes hitting your daily protein target far easier." });
    if (profile.goal === "muscle_gain" || profile.goal === "recomposition")
      list.push({ name: "Creatine monohydrate (3–5 g/day)", why: "The most-studied supplement for strength and lean mass." });
    list.push({ name: "Vitamin D3 (1000–2000 IU)", why: "Commonly deficient; supports recovery, bones and hormones." });
    if (profile.dietPreference === "vegan" || profile.dietPreference === "vegetarian")
      list.push({ name: "Vitamin B12 + Omega-3 (algae)", why: "Hard to obtain from a fully plant-based diet." });
    else if (profile.dietPreference !== "pescatarian")
      list.push({ name: "Omega-3 fish oil", why: "Supports joint health and recovery if you rarely eat oily fish." });
    return list;
  }, [profile]);

  const swapMeal = (meal: PlannedMeal, newId: string) => {
    setOverride(date, { meals: { [meal.slot]: { itemId: newId } } });
    setSwapping(null);
    pushToast({ icon: "🔄", title: "Meal swapped", body: "Day totals recalculated instantly." });
  };

  const adjustPortion = (meal: PlannedMeal, delta: number) => {
    const next = Math.min(Math.max(meal.portions + delta, 0.5), 3);
    setOverride(date, { meals: { [meal.slot]: { itemId: meal.item.id, portions: next } } });
  };

  return (
    <div className="space-y-5">
      <header className="anim-slide-up">
        <h1 className="text-2xl font-extrabold sm:text-3xl">My Plan</h1>
        <p className="mt-1 text-sm text-muted">
          Week {week} of {Math.ceil(plan.durationDays / 7)} · full {plan.durationDays}-day program · plan v{plan.version}
        </p>
      </header>

      {/* Day strip */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {Array.from({ length: plan.durationDays }, (_, i) => i)
          .slice(Math.max(dayIndex - 3, 0), Math.max(dayIndex - 3, 0) + 14)
          .map((i) => {
            const d = addDays(plan.startDate, i);
            const dt = new Date(d + "T12:00:00");
            return (
              <button
                key={i}
                onClick={() => setDayIndex(i)}
                className={`flex w-14 shrink-0 flex-col items-center rounded-2xl border py-2 text-xs transition ${
                  i === dayIndex
                    ? "border-primary bg-primary text-white"
                    : d === today
                      ? "border-primary/50 bg-surface font-semibold"
                      : "border-line bg-surface text-muted"
                }`}
              >
                <span className="font-medium">{dt.toLocaleDateString(undefined, { weekday: "short" })}</span>
                <span className="text-base font-bold">{dt.getDate()}</span>
                <span className="text-[9px]">D{i + 1}</span>
              </button>
            );
          })}
      </div>
      <div className="flex items-center justify-between text-sm">
        <button onClick={() => setDayIndex((d) => Math.max(d - 1, 0))} className="rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold">← Prev</button>
        <p className="font-semibold">
          {new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
          {isToday && <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary-strong dark:text-primary">TODAY</span>}
        </p>
        <button onClick={() => setDayIndex((d) => Math.min(d + 1, plan.durationDays - 1))} className="rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold">Next →</button>
      </div>

      {/* Day summary */}
      <section className="anim-slide-up grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Mini label="Planned intake" value={`${day.totalKcal}`} unit="kcal" note={kcalDiff === 0 ? "on target" : kcalDiff > 0 ? `+${kcalDiff} vs target` : `${kcalDiff} vs target`} />
        <Mini label="Protein / Carbs / Fat" value={`${day.macros.proteinG}/${day.macros.carbsG}/${day.macros.fatG}`} unit="g" note={`targets ${plan.macros.proteinG}/${plan.macros.carbsG}/${plan.macros.fatG} g`} />
        <Mini label="Workout burn" value={`~${day.workout.totalKcal}`} unit="kcal" note={day.workout.isRest ? "rest day" : `${day.workout.totalMin} min session`} />
        <Mini label="Hydration" value={`${(day.hydrationMl / 1000).toFixed(1)}`} unit="L" note="spread across the day" />
      </section>

      <p className="rounded-2xl border border-line bg-surface p-3 text-sm text-muted">💡 {day.tip}</p>

      {/* Nutrition */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">🥗 Nutrition</h2>
        {day.meals.map((meal) => {
          const eaten = log.mealsEaten.includes(meal.slot);
          const alts = swapping === meal.slot ? mealAlternatives(profile, meal.slot, meal.item.id) : [];
          return (
            <div key={meal.slot} className="anim-slide-up rounded-3xl border border-line bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-primary">{meal.slotLabel} · {meal.time}</p>
                  <h3 className="mt-0.5 text-base font-bold">{meal.item.name}</h3>
                  <p className="text-xs text-muted">{meal.item.cuisine} · {meal.portions}× serving — {meal.item.servingDesc}</p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-base font-extrabold">{meal.kcal} kcal</p>
                  <p className="text-muted">P {meal.proteinG}g · C {meal.carbsG}g · F {meal.fatG}g</p>
                </div>
              </div>

              <details className="mt-3 rounded-2xl bg-surface-2 p-3 text-sm">
                <summary className="cursor-pointer text-xs font-semibold text-muted">📖 Recipe & links</summary>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed">
                  {meal.item.recipe.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={mealSearchUrl(meal.item)} target="_blank" rel="noreferrer" className="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger">▶ YouTube tutorial</a>
                  <a href={recipeSearchUrl(meal.item)} target="_blank" rel="noreferrer" className="rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">🔗 Full recipes online</a>
                </div>
              </details>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {isToday && (
                  <button
                    onClick={() => toggleMeal(date, meal.slot, meal.kcal)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold ${eaten ? "bg-primary text-white" : "border border-line bg-surface-2"}`}
                  >
                    {eaten ? "✓ Eaten" : "Mark eaten"}
                  </button>
                )}
                <button onClick={() => setSwapping(swapping === meal.slot ? null : meal.slot)} className="rounded-xl border border-line bg-surface-2 px-3 py-2 text-xs font-semibold">
                  🔄 Swap meal
                </button>
                <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-2 px-2 py-1">
                  <button onClick={() => adjustPortion(meal, -0.25)} className="px-1.5 text-sm font-bold">−</button>
                  <span className="text-xs font-semibold">{meal.portions}×</span>
                  <button onClick={() => adjustPortion(meal, 0.25)} className="px-1.5 text-sm font-bold">+</button>
                </div>
              </div>

              {swapping === meal.slot && (
                <div className="anim-slide-up mt-3 grid gap-2 sm:grid-cols-2">
                  {alts.slice(0, 6).map((alt) => (
                    <button key={alt.id} onClick={() => swapMeal(meal, alt.id)} className="rounded-2xl border border-line bg-surface-2 p-3 text-left text-xs hover:border-primary">
                      <span className="block font-semibold">{alt.name}</span>
                      <span className="text-muted">{alt.kcalPerServing} kcal · P {alt.proteinG}g — {alt.cuisine}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <div className="rounded-3xl border border-line bg-surface p-4 text-sm">
          <h3 className="font-bold">💊 Optional supplements</h3>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
            {supplements.map((s) => (
              <li key={s.name}><b className="text-foreground">{s.name}</b> — {s.why}</li>
            ))}
          </ul>
          <p className="mt-2 text-[10px] text-muted">Supplements are optional. Food first. Check with a doctor if you have medical conditions.</p>
        </div>
      </section>

      {/* Workout */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">🏋️ Workout — {day.workout.focus}</h2>
          {!day.workout.isRest && isToday && !log.workoutDone && (
            <button onClick={() => setWorkoutDone(date, true, day.workout.totalKcal)} className="rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white">
              Mark complete ✓
            </button>
          )}
          {log.workoutDone && <span className="text-xs font-bold text-primary">✓ Done</span>}
        </div>

        {day.workout.warmup.length > 0 && (
          <div className="rounded-2xl border border-line bg-surface p-3 text-xs text-muted">
            <b className="text-foreground">Warm-up:</b> {day.workout.warmup.join(" · ")}
          </div>
        )}

        {day.workout.exercises.length === 0 && (
          <p className="rounded-3xl border border-line bg-surface p-5 text-sm text-muted">
            Full rest today. {day.workout.cooldown.join(" · ")}
          </p>
        )}

        {day.workout.exercises.map((pe, i) => (
          <div key={pe.def.id + i} className="anim-slide-up rounded-3xl border border-line bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-bold">{i + 1}. {pe.def.name}</h3>
                <p className="text-xs text-muted">{pe.def.muscle} · {pe.def.type}</p>
              </div>
              <div className="text-right text-xs">
                <p className="font-extrabold">{pe.sets} × {pe.reps}</p>
                <p className="text-muted">{pe.restSec > 0 ? `rest ${pe.restSec}s · ` : ""}~{pe.kcalBurned} kcal</p>
              </div>
            </div>
            <p className="mt-2 rounded-xl bg-surface-2 p-2.5 text-xs">
              <b>Your level ({profile.experience}):</b> {pe.def.variations[profile.experience]}
            </p>
            {showVariations === pe.def.id + i ? (
              <div className="anim-slide-up mt-2 space-y-1 text-xs text-muted">
                {(["beginner", "intermediate", "advanced"] as const).filter((l) => l !== profile.experience).map((l) => (
                  <p key={l}><b className="text-foreground">{l}:</b> {pe.def.variations[l]}</p>
                ))}
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={exerciseSearchUrl(pe.def)} target="_blank" rel="noreferrer" className="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger">▶ Watch form video</a>
              <a href={pe.def.guideUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">🔗 Exercise guide</a>
              <button onClick={() => setShowVariations(showVariations === pe.def.id + i ? null : pe.def.id + i)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted">
                {showVariations === pe.def.id + i ? "Hide" : "Other"} variations
              </button>
            </div>
          </div>
        ))}

        {day.workout.cooldown.length > 0 && day.workout.exercises.length > 0 && (
          <div className="rounded-2xl border border-line bg-surface p-3 text-xs text-muted">
            <b className="text-foreground">Cool-down & recovery:</b> {day.workout.cooldown.join(" · ")}
          </div>
        )}
      </section>
    </div>
  );
}

function Mini({ label, value, unit, note }: { label: string; value: string; unit: string; note: string }) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-lg font-extrabold">{value} <span className="text-xs font-medium text-muted">{unit}</span></p>
      <p className="text-[10px] text-muted">{note}</p>
    </div>
  );
}
