import { EXERCISES } from "./data/exercises";
import { dietAllows, MEALS } from "./data/meals";
import { addDays, hashCode, kcalBurnedFor, rng } from "./engine";
import {
  DayOverrides,
  DayPlan,
  DayWorkout,
  ExerciseDef,
  MealItem,
  MealSlot,
  PlanParams,
  PlannedExercise,
  PlannedMeal,
  UserProfile,
} from "./types";

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack1: "Morning snack",
  snack2: "Evening snack",
  snack3: "Late snack",
};

const SLOT_DISTRIBUTION: Record<number, Partial<Record<MealSlot, number>>> = {
  3: { breakfast: 0.3, lunch: 0.4, dinner: 0.3 },
  4: { breakfast: 0.25, snack1: 0.1, lunch: 0.35, dinner: 0.3 },
  5: { breakfast: 0.25, snack1: 0.1, lunch: 0.3, snack2: 0.1, dinner: 0.25 },
  6: { breakfast: 0.22, snack1: 0.09, lunch: 0.28, snack2: 0.09, dinner: 0.24, snack3: 0.08 },
};

const SLOT_ORDER: MealSlot[] = ["breakfast", "snack1", "lunch", "snack2", "dinner", "snack3"];

function slotTime(slot: MealSlot, wake: string, sleep: string): string {
  const wakeH = parseInt(wake.split(":")[0] || "7", 10);
  const sleepH = parseInt(sleep.split(":")[0] || "23", 10);
  const map: Record<MealSlot, number> = {
    breakfast: wakeH + 1,
    snack1: wakeH + 4,
    lunch: 13,
    snack2: 17,
    dinner: Math.max(sleepH - 3, 19),
    snack3: Math.max(sleepH - 1, 21),
  };
  const h = Math.min(map[slot], 23);
  return `${String(h).padStart(2, "0")}:00`;
}

function eligibleMeals(profile: UserProfile, slot: MealSlot): MealItem[] {
  return MEALS.filter(
    (it) =>
      it.slot.includes(slot) &&
      dietAllows(profile.dietPreference, it.category) &&
      !it.allergens.some((a) => profile.allergies.includes(a))
  );
}

function shuffled<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  const rand = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function mealAlternatives(profile: UserProfile, slot: MealSlot, excludeId: string): MealItem[] {
  return eligibleMeals(profile, slot).filter((m) => m.id !== excludeId);
}

function planMeal(
  profile: UserProfile,
  plan: PlanParams,
  slot: MealSlot,
  dayIndex: number,
  override?: { itemId?: string; portions?: number }
): PlannedMeal {
  const pct = SLOT_DISTRIBUTION[profile.mealsPerDay]?.[slot] ?? 0.25;
  const targetKcal = plan.dailyCalories * pct;

  let pool = eligibleMeals(profile, slot);
  if (pool.length === 0) pool = MEALS.filter((it) => it.slot.includes(slot));
  const rotation = shuffled(pool, plan.seed + hashCode(slot));
  let item = rotation[dayIndex % rotation.length];
  if (override?.itemId) {
    const swapped = MEALS.find((m) => m.id === override.itemId);
    if (swapped) item = swapped;
  }

  let portions = override?.portions ?? Math.round((targetKcal / item.kcalPerServing) * 4) / 4;
  portions = Math.min(Math.max(portions, 0.5), 3);

  return {
    slot,
    slotLabel: SLOT_LABELS[slot],
    time: slotTime(slot, profile.wakeTime, profile.sleepTime),
    item,
    portions,
    kcal: Math.round(item.kcalPerServing * portions),
    proteinG: Math.round(item.proteinG * portions),
    carbsG: Math.round(item.carbsG * portions),
    fatG: Math.round(item.fatG * portions),
  };
}

// ---------------- workouts ----------------

const TRAINING_DAY_PATTERNS: Record<number, number[]> = {
  1: [1],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
};

function splitFor(daysPerWeek: number): string[] {
  if (daysPerWeek <= 2) return ["Full body", "Full body"];
  if (daysPerWeek === 3) return ["Full body A", "Full body B", "Full body C"];
  if (daysPerWeek === 4) return ["Upper body", "Lower body", "Upper body", "Lower body"];
  if (daysPerWeek === 5) return ["Push", "Pull", "Legs", "Upper body", "Lower body"];
  return ["Push", "Pull", "Legs", "Push", "Pull", "Legs", "Active recovery"];
}

const FOCUS_MUSCLES: Record<string, string[]> = {
  "Full body": ["Chest", "Back", "Quads", "Glutes", "Core", "Shoulders"],
  "Upper body": ["Chest", "Back", "Shoulders", "Triceps", "Biceps", "Rear delts", "Upper chest", "Side delts"],
  "Lower body": ["Quads", "Glutes", "Hamstrings", "Calves", "Core"],
  Push: ["Chest", "Shoulders", "Triceps", "Upper chest", "Side delts"],
  Pull: ["Back", "Biceps", "Rear delts"],
  Legs: ["Quads", "Glutes", "Hamstrings", "Calves"],
};

function focusMatches(focus: string, muscle: string): boolean {
  const key = focus.replace(/ [ABC]$/, "");
  const groups = FOCUS_MUSCLES[key] ?? FOCUS_MUSCLES["Full body"];
  return groups.some((g) => muscle.toLowerCase().includes(g.toLowerCase()));
}

function injuryExcludes(profile: UserProfile, def: ExerciseDef): boolean {
  return def.contraindications.some((c) =>
    profile.injuries.some((inj) => inj.toLowerCase().includes(c) || c.includes(inj.toLowerCase()))
  );
}

function eligibleExercises(profile: UserProfile, type?: string): ExerciseDef[] {
  return EXERCISES.filter((e) => {
    if (!profile.gymAccess && e.equipment === "gym") return false;
    if (injuryExcludes(profile, e)) return false;
    if (type && e.type !== type) return false;
    return true;
  });
}

interface SetScheme {
  sets: number;
  reps: string;
  restSec: number;
}

function schemeFor(profile: UserProfile): SetScheme {
  switch (profile.experience) {
    case "beginner":
      return { sets: 3, reps: "10–12", restSec: 60 };
    case "intermediate":
      return { sets: 3, reps: "8–12", restSec: 75 };
    case "advanced":
      return { sets: 4, reps: "6–10", restSec: 90 };
  }
}

function plannedExercise(
  def: ExerciseDef,
  profile: UserProfile,
  weightKg: number,
  scheme: SetScheme
): PlannedExercise {
  let durationMin: number;
  if (def.type === "cardio") {
    durationMin = Math.min(Math.max(Math.round(profile.workoutMinutesPerSession * 0.3), 10), 25);
    return {
      def,
      sets: 1,
      reps: `${durationMin} min`,
      restSec: 0,
      durationMin,
      kcalBurned: kcalBurnedFor(def.met, weightKg, durationMin),
    };
  }
  const workSecPerSet = 45;
  durationMin = Math.round((scheme.sets * (workSecPerSet + scheme.restSec)) / 60);
  const activeMin = (scheme.sets * workSecPerSet) / 60;
  return {
    def,
    sets: scheme.sets,
    reps: scheme.reps,
    restSec: scheme.restSec,
    durationMin,
    kcalBurned: kcalBurnedFor(def.met, weightKg, activeMin) + kcalBurnedFor(2, weightKg, durationMin - activeMin),
  };
}

export function buildDayWorkout(
  profile: UserProfile,
  plan: PlanParams,
  dayIndex: number,
  weightKg: number,
  overrides?: DayOverrides
): DayWorkout {
  const weekday = dayIndex % 7;
  const pattern = TRAINING_DAY_PATTERNS[Math.min(Math.max(profile.workoutDaysPerWeek, 1), 7)];
  const trainingIdx = pattern.indexOf(weekday);

  if (trainingIdx === -1) {
    const mobility = eligibleExercises(profile, "mobility");
    const pick = shuffled(mobility, plan.seed + dayIndex)[0];
    return {
      focus: "Rest & recovery",
      isRest: true,
      exercises: pick
        ? [
            {
              def: pick,
              sets: 1,
              reps: "10–15 min",
              restSec: 0,
              durationMin: 12,
              kcalBurned: kcalBurnedFor(pick.met, weightKg, 12),
            },
          ]
        : [],
      warmup: [],
      cooldown: ["Aim for 7,000–10,000 steps today", "Prioritise 7–9 hours of sleep"],
      totalKcal: pick ? kcalBurnedFor(pick.met, weightKg, 12) : 0,
      totalMin: pick ? 12 : 0,
    };
  }

  const split = splitFor(profile.workoutDaysPerWeek);
  let focus = split[trainingIdx % split.length];
  if (overrides?.workoutSwappedFocus) focus = overrides.workoutSwappedFocus;

  if (focus === "Active recovery") {
    const mob = eligibleExercises(profile, "mobility");
    const cardioEasy = eligibleExercises(profile, "cardio").filter((e) => e.met <= 5);
    const picks = [...shuffled(cardioEasy, plan.seed + dayIndex).slice(0, 1), ...shuffled(mob, plan.seed + dayIndex + 1).slice(0, 2)];
    const exs = picks.map((d) => plannedExercise(d, profile, weightKg, schemeFor(profile)));
    return {
      focus,
      isRest: false,
      exercises: exs,
      warmup: ["5 min easy walk"],
      cooldown: ["Deep breathing 2 min"],
      totalKcal: exs.reduce((s, e) => s + e.kcalBurned, 0),
      totalMin: exs.reduce((s, e) => s + e.durationMin, 0),
    };
  }

  const scheme = schemeFor(profile);
  const strength = eligibleExercises(profile, "strength").filter((e) => focusMatches(focus, e.muscle));
  const core = eligibleExercises(profile, "core");
  const cardio = eligibleExercises(profile, "cardio");

  const perExerciseMin = (scheme.sets * (45 + scheme.restSec)) / 60;
  const budget = Math.max(profile.workoutMinutesPerSession - 10, 20); // minus warmup/cooldown
  const wantCardio = profile.goal === "fat_loss" || profile.goal === "recomposition";
  const cardioMin = wantCardio ? Math.min(Math.max(Math.round(budget * 0.3), 10), 25) : 0;
  const strengthCount = Math.min(
    Math.max(Math.floor((budget - cardioMin) / perExerciseMin) - 1, 3),
    profile.experience === "beginner" ? 5 : 7
  );

  const rotatedStrength = shuffled(strength, plan.seed + hashCode(focus) + Math.floor(dayIndex / 7));
  const chosen: ExerciseDef[] = [];
  const muscles = new Set<string>();
  for (const e of rotatedStrength) {
    if (chosen.length >= strengthCount) break;
    if (muscles.has(e.muscle) && rotatedStrength.length > strengthCount) continue;
    chosen.push(e);
    muscles.add(e.muscle);
  }
  for (const e of rotatedStrength) {
    if (chosen.length >= strengthCount) break;
    if (!chosen.includes(e)) chosen.push(e);
  }

  const corePick = shuffled(core, plan.seed + dayIndex)[0];
  if (corePick) chosen.push(corePick);

  const exercises = chosen.map((d) => plannedExercise(d, profile, weightKg, scheme));
  if (wantCardio && cardio.length) {
    const cd = shuffled(cardio, plan.seed + dayIndex + 7)[0];
    exercises.push({
      def: cd,
      sets: 1,
      reps: `${cardioMin} min`,
      restSec: 0,
      durationMin: cardioMin,
      kcalBurned: kcalBurnedFor(cd.met, weightKg, cardioMin),
    });
  }

  return {
    focus,
    isRest: false,
    exercises,
    warmup: ["5 min light cardio (march, cycle or walk)", "Dynamic stretches: arm circles, leg swings, hip openers"],
    cooldown: ["5 min easy walk to bring heart rate down", "Static stretching for the muscles trained today"],
    totalKcal: exercises.reduce((s, e) => s + e.kcalBurned, 0),
    totalMin: exercises.reduce((s, e) => s + e.durationMin, 0) + 10,
  };
}

const DAILY_TIPS = [
  "Protein at every meal keeps you full and protects muscle while losing fat.",
  "Consistency beats perfection — an 80% adherent week still moves you forward.",
  "Drink a glass of water before each meal; it naturally moderates portions.",
  "Sleep is when your body repairs. Under 7 hours raises hunger hormones by ~15%.",
  "Progressive overload: aim to add a rep or a little weight each week.",
  "Walking 8–10k steps burns 300–400 extra calories without gym time.",
  "Weigh yourself at the same time each day; judge by the weekly average, not daily swings.",
  "Hunger between meals? Reach for protein or fibre first — they satisfy longest.",
  "Muscles grow on rest days. Recovery is part of the program, not a break from it.",
  "A 10-minute workout you do beats the 60-minute one you skip.",
  "Plateaus are normal: your body adapts. Trust the recalibrated plan and keep going.",
  "Caffeine within 8 hours of bedtime can quietly wreck recovery — time it early.",
];

export function getDayPlan(
  profile: UserProfile,
  plan: PlanParams,
  dayIndex: number,
  currentWeightKg: number,
  overrides?: DayOverrides
): DayPlan {
  const date = addDays(plan.startDate, dayIndex);
  const slots = SLOT_ORDER.filter((s) => SLOT_DISTRIBUTION[profile.mealsPerDay]?.[s] !== undefined);
  const meals = slots
    .map((slot) => planMeal(profile, plan, slot, dayIndex, overrides?.meals?.[slot]))
    .filter((mealPlan) => !overrides?.meals?.[mealPlan.slot]?.skipped);

  let workout = buildDayWorkout(profile, plan, dayIndex, currentWeightKg, overrides);
  if (overrides?.workoutSkipped) {
    workout = { ...workout, isRest: true, exercises: [], totalKcal: 0, totalMin: 0, focus: workout.focus + " (skipped)" };
  }
  if (overrides?.extraActivityKcal) {
    workout = { ...workout, totalKcal: workout.totalKcal + overrides.extraActivityKcal };
  }

  return {
    dayIndex,
    date,
    meals,
    workout,
    totalKcal: meals.reduce((s, mm) => s + mm.kcal, 0),
    macros: {
      proteinG: meals.reduce((s, mm) => s + mm.proteinG, 0),
      carbsG: meals.reduce((s, mm) => s + mm.carbsG, 0),
      fatG: meals.reduce((s, mm) => s + mm.fatG, 0),
    },
    hydrationMl: plan.hydrationMl,
    tip: DAILY_TIPS[dayIndex % DAILY_TIPS.length],
  };
}
