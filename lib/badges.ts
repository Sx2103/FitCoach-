import { Badge, UserData, UserProfile } from "./types";
import { goalCompletionPct } from "./engine";

export const BADGE_DEFS: Omit<Badge, "earnedOn">[] = [
  { id: "first-workout", name: "First Rep", desc: "Completed your first workout", icon: "🏋️" },
  { id: "first-weighin", name: "On the Record", desc: "Logged your first weigh-in", icon: "⚖️" },
  { id: "meal-master", name: "Clean Sweep", desc: "Logged every meal in a day", icon: "🍽️" },
  { id: "hydro-hero", name: "Hydro Hero", desc: "Hit your water target", icon: "💧" },
  { id: "streak-3", name: "Warming Up", desc: "3-day activity streak", icon: "🔥" },
  { id: "streak-7", name: "One Week Strong", desc: "7-day activity streak", icon: "⚡" },
  { id: "streak-30", name: "Unstoppable", desc: "30-day activity streak", icon: "🚀" },
  { id: "workouts-10", name: "Double Digits", desc: "10 workouts completed", icon: "💪" },
  { id: "workouts-50", name: "Iron Habit", desc: "50 workouts completed", icon: "🏆" },
  { id: "quarter-way", name: "25% There", desc: "A quarter of the way to your goal", icon: "🌱" },
  { id: "halfway", name: "Halfway Hero", desc: "Halfway to your goal weight", icon: "🌗" },
  { id: "goal-reached", name: "Goal Crusher", desc: "Reached your target weight", icon: "👑" },
];

export function computeStreak(data: UserData, todayISO: string): number {
  let streak = 0;
  const d = new Date(todayISO + "T12:00:00");
  for (let i = 0; i < 400; i++) {
    const iso = d.toISOString().slice(0, 10);
    const log = data.logs[iso];
    const active = log && (log.mealsEaten.length > 0 || log.workoutDone || log.waterMl > 0);
    if (active) {
      streak++;
    } else if (i > 0) {
      break; // today not yet logged doesn't break the streak
    } else if (i === 0 && !active) {
      // check yesterday onward
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function evaluateBadges(
  data: UserData,
  profile: UserProfile,
  todayISO: string,
  hydrationTarget: number
): Badge[] {
  const earned = new Map(data.badges.map((b) => [b.id, b]));
  const logs = Object.values(data.logs);
  const workouts = logs.filter((l) => l.workoutDone).length;
  const streak = computeStreak(data, todayISO);
  const latestWeight = data.weighIns.length
    ? data.weighIns[data.weighIns.length - 1].weightKg
    : profile.startWeightKg;
  const pct = goalCompletionPct(profile.startWeightKg, profile.targetWeightKg, latestWeight);
  const todayLog = data.logs[todayISO];

  const award = (id: string, condition: boolean) => {
    if (condition && !earned.has(id)) {
      const def = BADGE_DEFS.find((b) => b.id === id)!;
      earned.set(id, { ...def, earnedOn: todayISO });
    }
  };

  award("first-workout", workouts >= 1);
  award("first-weighin", data.weighIns.length >= 1);
  award("meal-master", !!todayLog && todayLog.mealsEaten.length >= profile.mealsPerDay);
  award("hydro-hero", !!todayLog && todayLog.waterMl >= hydrationTarget);
  award("streak-3", streak >= 3);
  award("streak-7", streak >= 7);
  award("streak-30", streak >= 30);
  award("workouts-10", workouts >= 10);
  award("workouts-50", workouts >= 50);
  award("quarter-way", pct >= 25);
  award("halfway", pct >= 50);
  award("goal-reached", pct >= 100);

  return Array.from(earned.values());
}
