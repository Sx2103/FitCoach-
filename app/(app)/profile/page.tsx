"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import {
  ACTIVITY_LABELS,
  ActivityLevel,
  DIET_LABELS,
  DietPreference,
  ExperienceLevel,
  GOAL_LABELS,
  Goal,
} from "@/lib/types";

export default function ProfilePage() {
  const { user, data, updateProfile, setReminders, pushToast } = useStore();
  const profile = data.profile!;
  const plan = data.plan!;
  const r = data.reminders;

  const [targetWeight, setTargetWeight] = useState(profile.targetWeightKg);
  const [timeline, setTimeline] = useState(profile.timelineWeeks);
  const [mealsPerDay, setMealsPerDay] = useState(profile.mealsPerDay);
  const [workoutDays, setWorkoutDays] = useState(profile.workoutDaysPerWeek);
  const [minutes, setMinutes] = useState(profile.workoutMinutesPerSession);

  const applyChanges = () => {
    updateProfile({
      targetWeightKg: targetWeight,
      timelineWeeks: timeline,
      mealsPerDay,
      workoutDaysPerWeek: workoutDays,
      workoutMinutesPerSession: minutes,
    });
  };

  const requestNotifications = async () => {
    if (typeof Notification === "undefined") {
      pushToast({ icon: "⚠️", title: "Not supported", body: "This browser doesn't support notifications." });
      return;
    }
    const perm = await Notification.requestPermission();
    pushToast({
      icon: perm === "granted" ? "🔔" : "🔕",
      title: perm === "granted" ? "Notifications on" : "Notifications blocked",
      body: perm === "granted" ? "You'll get reminders even when the tab is in background." : "In-app reminders will still work.",
    });
  };

  const toggle = (key: keyof typeof r) => {
    if (key === "hydrationIntervalMin") return;
    setReminders({ ...r, [key]: !r[key] });
  };

  return (
    <div className="space-y-6">
      <header className="anim-slide-up">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Profile & Settings</h1>
        <p className="mt-1 text-sm text-muted">{user!.name} · {user!.email}</p>
      </header>

      {/* Current plan summary */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5 text-sm">
        <h2 className="font-bold">Current plan (v{plan.version})</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <PlanStat label="Daily calories" value={`${plan.dailyCalories} kcal`} />
          <PlanStat label="TDEE / BMR" value={`${plan.tdee} / ${plan.bmr}`} />
          <PlanStat label="Protein target" value={`${plan.macros.proteinG} g (${plan.proteinPerKg}g/kg)`} />
          <PlanStat label="Hydration" value={`${(plan.hydrationMl / 1000).toFixed(1)} L/day`} />
        </div>
      </section>

      {/* Goal editing — triggers adaptive recalc */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-bold">Adjust goals & schedule</h2>
        <p className="mt-1 text-xs text-muted">Any change instantly recalculates calories, macros and your remaining plan.</p>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Slider label={`Target weight — ${targetWeight} kg`} min={35} max={200} value={targetWeight} onChange={setTargetWeight} />
          <Slider label={`Timeline — ${timeline} weeks`} min={4} max={52} value={timeline} onChange={setTimeline} />
          <Slider label={`Workout days/week — ${workoutDays}`} min={1} max={7} value={workoutDays} onChange={setWorkoutDays} />
          <Slider label={`Session length — ${minutes} min`} min={20} max={120} step={5} value={minutes} onChange={setMinutes} />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Meals per day</p>
          <div className="flex gap-2">
            {([3, 4, 5, 6] as const).map((n) => (
              <button
                key={n}
                onClick={() => setMealsPerDay(n)}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold ${mealsPerDay === n ? "border-primary bg-primary/10 text-primary-strong dark:text-primary" : "border-line bg-surface-2"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Select label="Goal" value={profile.goal} options={GOAL_LABELS} onChange={(v) => updateProfile({ goal: v as Goal })} />
          <Select label="Diet" value={profile.dietPreference} options={DIET_LABELS} onChange={(v) => updateProfile({ dietPreference: v as DietPreference })} />
          <Select label="Activity level" value={profile.activityLevel} options={ACTIVITY_LABELS} onChange={(v) => updateProfile({ activityLevel: v as ActivityLevel })} />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Experience</p>
          <div className="flex gap-2">
            {(["beginner", "intermediate", "advanced"] as ExperienceLevel[]).map((x) => (
              <button
                key={x}
                onClick={() => updateProfile({ experience: x })}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold ${profile.experience === x ? "border-primary bg-primary/10 text-primary-strong dark:text-primary" : "border-line bg-surface-2"}`}
              >
                {x[0].toUpperCase() + x.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <button onClick={applyChanges} className="mt-6 w-full rounded-xl bg-primary py-3 text-sm font-bold text-white transition hover:bg-primary-strong sm:w-auto sm:px-8">
          Apply & recalculate plan 🔄
        </button>
      </section>

      {/* Reminders */}
      <section className="anim-slide-up rounded-3xl border border-line bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">🔔 Reminders</h2>
          <button onClick={requestNotifications} className="rounded-xl border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold">
            Enable browser notifications
          </button>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {([
            ["meals", "🍽️ Meal reminders", "Nudges at each scheduled meal time"],
            ["workout", "💪 Workout reminders", "At your preferred training time"],
            ["hydration", "💧 Hydration reminders", `Every ${r.hydrationIntervalMin} min while behind target`],
            ["sleep", "😴 Sleep reminder", "30 min before your bedtime"],
            ["weeklyCheckin", "📋 Weekly check-in", "Sunday morning weigh-in & review"],
          ] as const).map(([key, label, desc]) => (
            <button
              key={key}
              onClick={() => toggle(key)}
              className={`flex items-center justify-between rounded-2xl border p-3 text-left text-sm ${r[key] ? "border-primary/50 bg-primary/5" : "border-line bg-surface-2"}`}
            >
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="text-xs text-muted">{desc}</span>
              </span>
              <span className={`ml-3 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${r[key] ? "bg-primary" : "bg-line"}`}>
                <span className={`h-5 w-5 rounded-full bg-white shadow transition ${r[key] ? "translate-x-5" : ""}`} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <p className="pb-4 text-center text-[11px] text-muted">
        FitCoach AI provides general fitness guidance, not medical advice.
      </p>
    </div>
  );
}

function PlanStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-bold">{value}</p>
    </div>
  );
}

function Slider({ label, min, max, step = 1, value, onChange }: { label: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full" />
    </label>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: Record<string, string>; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
      >
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>{v}</option>
        ))}
      </select>
    </label>
  );
}
