"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { computeTargets, macroSplitFor } from "@/lib/engine";
import {
  ACTIVITY_LABELS,
  ActivityLevel,
  Allergen,
  DIET_LABELS,
  DietPreference,
  ExperienceLevel,
  GOAL_LABELS,
  Gender,
  Goal,
  UserProfile,
} from "@/lib/types";

const ALLERGENS: { id: Allergen; label: string }[] = [
  { id: "nuts", label: "🥜 Nuts" },
  { id: "dairy", label: "🥛 Dairy" },
  { id: "gluten", label: "🌾 Gluten" },
  { id: "soy", label: "🫘 Soy" },
  { id: "shellfish", label: "🦐 Shellfish" },
  { id: "eggs", label: "🥚 Eggs" },
];

const INJURY_OPTIONS = ["knee", "lower back", "shoulder", "wrist", "ankle", "elbow"];

const STEPS = ["About you", "Your goal", "Food", "Training", "Schedule", "Review"];

export default function OnboardingPage() {
  const { ready, user, saveProfile } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [age, setAge] = useState(28);
  const [gender, setGender] = useState<Gender>("male");
  const [heightCm, setHeightCm] = useState(172);
  const [weight, setWeight] = useState(82);
  const [targetWeight, setTargetWeight] = useState(72);
  const [timelineWeeks, setTimelineWeeks] = useState(16);
  const [activity, setActivity] = useState<ActivityLevel>("light");
  const [goal, setGoal] = useState<Goal>("fat_loss");
  const [diet, setDiet] = useState<DietPreference>("non_vegetarian");
  const [allergies, setAllergies] = useState<Allergen[]>([]);
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4 | 5 | 6>(4);
  const [gymAccess, setGymAccess] = useState(true);
  const [injuries, setInjuries] = useState<string[]>([]);
  const [experience, setExperience] = useState<ExperienceLevel>("beginner");
  const [workoutDays, setWorkoutDays] = useState(4);
  const [workoutMinutes, setWorkoutMinutes] = useState(60);
  const [workoutTime, setWorkoutTime] = useState<"morning" | "afternoon" | "evening">("evening");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [sleepTime, setSleepTime] = useState("23:00");

  useEffect(() => {
    if (ready && !user) router.replace("/");
  }, [ready, user, router]);

  const profile: UserProfile = useMemo(
    () => ({
      age,
      gender,
      heightCm,
      startWeightKg: weight,
      targetWeightKg: targetWeight,
      timelineWeeks,
      activityLevel: activity,
      goal,
      dietPreference: diet,
      allergies,
      mealsPerDay,
      gymAccess,
      injuries,
      experience,
      workoutDaysPerWeek: workoutDays,
      workoutMinutesPerSession: workoutMinutes,
      preferredWorkoutTime: workoutTime,
      wakeTime,
      sleepTime,
    }),
    [age, gender, heightCm, weight, targetWeight, timelineWeeks, activity, goal, diet, allergies, mealsPerDay, gymAccess, injuries, experience, workoutDays, workoutMinutes, workoutTime, wakeTime, sleepTime]
  );

  const preview = useMemo(() => {
    const t = computeTargets(profile, weight, timelineWeeks * 7);
    const { macros } = macroSplitFor(goal, t.dailyCalories, weight);
    return { ...t, macros };
  }, [profile, weight, timelineWeeks, goal]);

  const finish = () => {
    saveProfile(profile);
    router.push("/dashboard");
  };

  const toggleIn = <T,>(arr: T[], v: T, set: (next: T[]) => void) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  if (!ready || !user) return null;

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 py-8">
      <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
        <span>Step {step + 1} of {STEPS.length}</span>
        <span>{STEPS[step]}</span>
      </div>
      <div className="mb-8 h-2 overflow-hidden rounded-full bg-surface-2">
        <div
          className="progress-shimmer h-full rounded-full transition-all duration-500"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      <div key={step} className="anim-slide-up">
        {step === 0 && (
          <section>
            <h2 className="text-2xl font-bold">Tell us about yourself</h2>
            <p className="mt-1 text-sm text-muted">We use this to compute your metabolism (BMR/TDEE).</p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <Field label={`Age — ${age}`}>
                <input type="range" min={14} max={80} value={age} onChange={(e) => setAge(+e.target.value)} className="w-full" />
              </Field>
              <Field label="Gender">
                <div className="flex gap-2">
                  {(["male", "female", "other"] as Gender[]).map((g) => (
                    <Chip key={g} active={gender === g} onClick={() => setGender(g)}>
                      {g === "male" ? "Male" : g === "female" ? "Female" : "Other"}
                    </Chip>
                  ))}
                </div>
              </Field>
              <Field label={`Height — ${heightCm} cm`}>
                <input type="range" min={130} max={215} value={heightCm} onChange={(e) => setHeightCm(+e.target.value)} className="w-full" />
              </Field>
              <Field label={`Current weight — ${weight} kg`}>
                <input type="range" min={35} max={200} value={weight} onChange={(e) => setWeight(+e.target.value)} className="w-full" />
              </Field>
            </div>
            <Field label="Activity level (outside workouts)">
              <div className="mt-1 flex flex-col gap-2">
                {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((a) => (
                  <Chip key={a} active={activity === a} onClick={() => setActivity(a)} block>
                    {ACTIVITY_LABELS[a]}
                  </Chip>
                ))}
              </div>
            </Field>
          </section>
        )}

        {step === 1 && (
          <section>
            <h2 className="text-2xl font-bold">What&apos;s the mission?</h2>
            <p className="mt-1 text-sm text-muted">We&apos;ll keep the pace safe and sustainable.</p>
            <Field label="Primary goal">
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
                  <Chip key={g} active={goal === g} onClick={() => setGoal(g)} block>
                    {GOAL_LABELS[g]}
                  </Chip>
                ))}
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={`Target weight — ${targetWeight} kg`}>
                <input type="range" min={35} max={200} value={targetWeight} onChange={(e) => setTargetWeight(+e.target.value)} className="w-full" />
              </Field>
              <Field label={`Timeline — ${timelineWeeks} weeks`}>
                <input type="range" min={4} max={52} value={timelineWeeks} onChange={(e) => setTimelineWeeks(+e.target.value)} className="w-full" />
              </Field>
            </div>
            <div className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">Live preview</p>
              <p className="mt-1 text-muted">
                Daily target ≈ <b className="text-foreground">{preview.dailyCalories} kcal</b>{" "}
                ({preview.dailyDeltaKcal >= 0 ? "+" : ""}{preview.dailyDeltaKcal} kcal/day vs maintenance · ~
                {Math.abs(preview.weeklyRateKg)} kg/{preview.weeklyRateKg <= 0 ? "week loss" : "week gain"})
              </p>
              {preview.paceAdjusted && (
                <p className="mt-2 rounded-lg bg-warn/10 p-2 text-xs text-warn">
                  ⚠️ Your requested pace was adjusted to a safe rate. Realistic timeline: ~{preview.safeTimelineWeeks} weeks.
                </p>
              )}
            </div>
          </section>
        )}

        {step === 2 && (
          <section>
            <h2 className="text-2xl font-bold">Food preferences</h2>
            <p className="mt-1 text-sm text-muted">Your meal plan only includes food you can actually eat.</p>
            <Field label="Dietary preference">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(DIET_LABELS) as DietPreference[]).map((d) => (
                  <Chip key={d} active={diet === d} onClick={() => setDiet(d)} block>
                    {DIET_LABELS[d]}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Allergies & restrictions">
              <div className="flex flex-wrap gap-2">
                {ALLERGENS.map((a) => (
                  <Chip key={a.id} active={allergies.includes(a.id)} onClick={() => toggleIn(allergies, a.id, setAllergies)}>
                    {a.label}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Meals per day">
              <div className="flex gap-2">
                {([3, 4, 5, 6] as const).map((n) => (
                  <Chip key={n} active={mealsPerDay === n} onClick={() => setMealsPerDay(n)}>
                    {n}
                  </Chip>
                ))}
              </div>
            </Field>
          </section>
        )}

        {step === 3 && (
          <section>
            <h2 className="text-2xl font-bold">Training setup</h2>
            <p className="mt-1 text-sm text-muted">We program around your equipment, level and any niggles.</p>
            <Field label="Gym access?">
              <div className="flex gap-2">
                <Chip active={gymAccess} onClick={() => setGymAccess(true)}>🏋️ Yes, gym</Chip>
                <Chip active={!gymAccess} onClick={() => setGymAccess(false)}>🏠 Home only</Chip>
              </div>
            </Field>
            <Field label="Experience level">
              <div className="flex gap-2">
                {(["beginner", "intermediate", "advanced"] as ExperienceLevel[]).map((x) => (
                  <Chip key={x} active={experience === x} onClick={() => setExperience(x)}>
                    {x[0].toUpperCase() + x.slice(1)}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Injuries or limitations (we'll avoid risky movements)">
              <div className="flex flex-wrap gap-2">
                {INJURY_OPTIONS.map((i) => (
                  <Chip key={i} active={injuries.includes(i)} onClick={() => toggleIn(injuries, i, setInjuries)}>
                    {i}
                  </Chip>
                ))}
              </div>
            </Field>
          </section>
        )}

        {step === 4 && (
          <section>
            <h2 className="text-2xl font-bold">Your schedule</h2>
            <p className="mt-1 text-sm text-muted">Meals and workouts get slotted around your day.</p>
            <div className="grid grid-cols-2 gap-4">
              <Field label={`Workout days/week — ${workoutDays}`}>
                <input type="range" min={1} max={7} value={workoutDays} onChange={(e) => setWorkoutDays(+e.target.value)} className="w-full" />
              </Field>
              <Field label={`Minutes per session — ${workoutMinutes}`}>
                <input type="range" min={20} max={120} step={5} value={workoutMinutes} onChange={(e) => setWorkoutMinutes(+e.target.value)} className="w-full" />
              </Field>
              <Field label="Wake time">
                <input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm" />
              </Field>
              <Field label="Sleep time">
                <input type="time" value={sleepTime} onChange={(e) => setSleepTime(e.target.value)} className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm" />
              </Field>
            </div>
            <Field label="Preferred workout time">
              <div className="flex gap-2">
                {(["morning", "afternoon", "evening"] as const).map((t) => (
                  <Chip key={t} active={workoutTime === t} onClick={() => setWorkoutTime(t)}>
                    {t === "morning" ? "🌅" : t === "afternoon" ? "☀️" : "🌆"} {t[0].toUpperCase() + t.slice(1)}
                  </Chip>
                ))}
              </div>
            </Field>
          </section>
        )}

        {step === 5 && (
          <section>
            <h2 className="text-2xl font-bold">Your plan is ready 🎉</h2>
            <p className="mt-1 text-sm text-muted">Here&apos;s the engine output we&apos;ll build every day around.</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat label="Daily calories" value={`${preview.dailyCalories}`} unit="kcal" />
              <Stat label="Maintenance (TDEE)" value={`${preview.tdee}`} unit="kcal" />
              <Stat label={preview.dailyDeltaKcal <= 0 ? "Daily deficit" : "Daily surplus"} value={`${Math.abs(preview.dailyDeltaKcal)}`} unit="kcal" />
              <Stat label="Protein" value={`${preview.macros.proteinG}`} unit="g" />
              <Stat label="Carbs" value={`${preview.macros.carbsG}`} unit="g" />
              <Stat label="Fat" value={`${preview.macros.fatG}`} unit="g" />
            </div>
            <div className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
              <p>
                <b className="text-foreground">{weight} kg → {targetWeight} kg</b> over{" "}
                <b className="text-foreground">{timelineWeeks} weeks</b> · {GOAL_LABELS[goal]} ·{" "}
                {DIET_LABELS[diet]} · {mealsPerDay} meals/day · {workoutDays}x {gymAccess ? "gym" : "home"} workouts
              </p>
              {preview.paceAdjusted && (
                <p className="mt-2 rounded-lg bg-warn/10 p-2 text-xs text-warn">
                  ⚠️ Pace adjusted for safety — expect ~{Math.abs(preview.weeklyRateKg)} kg/week. We&apos;ll re-check as you log progress.
                </p>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <button
            onClick={() => setStep((s) => s - 1)}
            className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold"
          >
            ← Back
          </button>
        )}
        <button
          onClick={() => (step === STEPS.length - 1 ? finish() : setStep((s) => s + 1))}
          className="flex-1 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-strong"
        >
          {step === STEPS.length - 1 ? "Generate my full plan 🚀" : "Continue →"}
        </button>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  block,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  block?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${block ? "w-full text-left" : ""} ${
        active
          ? "border-primary bg-primary/10 text-primary-strong dark:text-primary"
          : "border-line bg-surface text-foreground hover:border-primary/50"
      }`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">
        {value} <span className="text-sm font-medium text-muted">{unit}</span>
      </p>
    </div>
  );
}
