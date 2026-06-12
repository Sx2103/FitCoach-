import {
  ACTIVITY_MULTIPLIERS,
  Goal,
  MacroSplit,
  PlanParams,
  UserProfile,
} from "./types";

export const KCAL_PER_KG = 7700;

export function mifflinStJeor(p: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: string;
}): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  if (p.gender === "male") return base + 5;
  if (p.gender === "female") return base - 161;
  return base - 78; // midpoint for other/unspecified
}

export function tdeeFor(profile: UserProfile, weightKg: number): number {
  const bmr = mifflinStJeor({
    weightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    gender: profile.gender,
  });
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel]);
}

export interface TargetResult {
  bmr: number;
  tdee: number;
  dailyCalories: number;
  dailyDeltaKcal: number;
  safeTimelineWeeks: number; // adjusted if requested pace was unsafe
  paceAdjusted: boolean;
  weeklyRateKg: number;
}

/**
 * Compute daily calorie target from current weight, target weight and timeline.
 * Clamps to safe bounds: max ~1% bodyweight loss/week, max surplus 500 kcal,
 * floor of 1200 (F) / 1500 (M) kcal.
 */
export function computeTargets(
  profile: UserProfile,
  currentWeightKg: number,
  remainingDays: number
): TargetResult {
  const bmr = Math.round(
    mifflinStJeor({
      weightKg: currentWeightKg,
      heightCm: profile.heightCm,
      age: profile.age,
      gender: profile.gender,
    })
  );
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel]);
  const deltaKg = profile.targetWeightKg - currentWeightKg; // negative = need loss
  const days = Math.max(remainingDays, 7);

  let dailyDelta = (deltaKg * KCAL_PER_KG) / days;

  // Safety clamps
  const maxWeeklyLossKg = Math.max(currentWeightKg * 0.01, 0.25);
  const maxDeficit = -(maxWeeklyLossKg * KCAL_PER_KG) / 7;
  const maxSurplus = 500;
  let paceAdjusted = false;
  if (dailyDelta < maxDeficit) {
    dailyDelta = maxDeficit;
    paceAdjusted = true;
  }
  if (dailyDelta > maxSurplus) {
    dailyDelta = maxSurplus;
    paceAdjusted = true;
  }

  if (profile.goal === "maintenance") dailyDelta = 0;
  if (profile.goal === "recomposition") dailyDelta = Math.min(dailyDelta, -200);

  let dailyCalories = Math.round(tdee + dailyDelta);
  const floor = profile.gender === "female" ? 1200 : 1500;
  if (dailyCalories < floor) {
    dailyCalories = floor;
    dailyDelta = dailyCalories - tdee;
    paceAdjusted = true;
  }

  const weeklyRateKg = (dailyDelta * 7) / KCAL_PER_KG;
  const safeTimelineWeeks =
    dailyDelta !== 0 && deltaKg !== 0
      ? Math.ceil(Math.abs((deltaKg * KCAL_PER_KG) / dailyDelta) / 7)
      : Math.round(days / 7);

  return {
    bmr,
    tdee,
    dailyCalories,
    dailyDeltaKcal: Math.round(dailyDelta),
    safeTimelineWeeks,
    paceAdjusted,
    weeklyRateKg: Math.round(weeklyRateKg * 100) / 100,
  };
}

export function macroSplitFor(
  goal: Goal,
  dailyCalories: number,
  weightKg: number
): { macros: MacroSplit; proteinPerKg: number } {
  const proteinPerKg =
    goal === "muscle_gain" ? 2.0 : goal === "fat_loss" ? 1.8 : goal === "recomposition" ? 2.0 : 1.6;
  let proteinG = Math.round(proteinPerKg * weightKg);
  const proteinKcal = proteinG * 4;
  // Cap protein at 35% of calories for very low targets
  if (proteinKcal > dailyCalories * 0.35) proteinG = Math.round((dailyCalories * 0.35) / 4);

  const fatPct = goal === "muscle_gain" ? 0.25 : 0.28;
  const fatG = Math.round((dailyCalories * fatPct) / 9);
  const carbsG = Math.max(
    Math.round((dailyCalories - proteinG * 4 - fatG * 9) / 4),
    50
  );
  return { macros: { proteinG, carbsG, fatG }, proteinPerKg };
}

export function hydrationTarget(weightKg: number, activityLevel: string): number {
  const base = weightKg * 35;
  const bonus = activityLevel === "active" || activityLevel === "very_active" ? 500 : 0;
  return Math.round((base + bonus) / 250) * 250;
}

export function buildPlanParams(
  profile: UserProfile,
  startDate: string,
  currentWeightKg?: number,
  prevVersion = 0
): PlanParams {
  const weight = currentWeightKg ?? profile.startWeightKg;
  const durationDays = Math.round(profile.timelineWeeks * 7);
  const t = computeTargets(profile, weight, durationDays);
  const { macros, proteinPerKg } = macroSplitFor(profile.goal, t.dailyCalories, weight);
  return {
    startDate,
    durationDays,
    dailyCalories: t.dailyCalories,
    macros,
    tdee: t.tdee,
    bmr: t.bmr,
    dailyDeltaKcal: t.dailyDeltaKcal,
    hydrationMl: hydrationTarget(weight, profile.activityLevel),
    proteinPerKg,
    version: prevVersion + 1,
    seed: hashCode(startDate + profile.goal + profile.dietPreference),
  };
}

/**
 * Adaptive recalculation: given latest weigh-in and elapsed time, recompute
 * calorie target and macros for the remaining plan duration.
 */
export function recalibratePlan(
  profile: UserProfile,
  plan: PlanParams,
  currentWeightKg: number,
  todayISO: string
): PlanParams {
  const elapsed = daysBetween(plan.startDate, todayISO);
  const remaining = Math.max(plan.durationDays - elapsed, 7);
  const t = computeTargets(profile, currentWeightKg, remaining);
  const { macros, proteinPerKg } = macroSplitFor(profile.goal, t.dailyCalories, currentWeightKg);
  return {
    ...plan,
    dailyCalories: t.dailyCalories,
    macros,
    tdee: t.tdee,
    bmr: t.bmr,
    dailyDeltaKcal: t.dailyDeltaKcal,
    hydrationMl: hydrationTarget(currentWeightKg, profile.activityLevel),
    proteinPerKg,
    version: plan.version + 1,
  };
}

/** Projected weight on a given day assuming plan adherence. */
export function projectedWeight(
  startWeightKg: number,
  dailyDeltaKcal: number,
  dayIndex: number
): number {
  return Math.round((startWeightKg + (dailyDeltaKcal * dayIndex) / KCAL_PER_KG) * 10) / 10;
}

/** Estimated completion: % progress toward target weight. */
export function goalCompletionPct(
  startKg: number,
  targetKg: number,
  currentKg: number
): number {
  const total = Math.abs(targetKg - startKg);
  if (total < 0.1) return 100;
  const done = startKg > targetKg ? startKg - currentKg : currentKg - startKg;
  return Math.min(Math.max(Math.round((done / total) * 100), 0), 100);
}

export function kcalBurnedFor(met: number, weightKg: number, minutes: number): number {
  return Math.round((met * 3.5 * weightKg) / 200 * minutes);
}

// ---------- date utils ----------

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

export function daysBetween(fromISO: string, toISOd: string): number {
  const a = new Date(fromISO + "T12:00:00").getTime();
  const b = new Date(toISOd + "T12:00:00").getTime();
  return Math.round((b - a) / 86400000);
}

export function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Deterministic PRNG (mulberry32) so day plans are stable across reloads. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
