export type Gender = "male" | "female" | "other";
export type Goal = "fat_loss" | "muscle_gain" | "recomposition" | "maintenance";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type DietPreference = "vegetarian" | "vegan" | "non_vegetarian" | "eggetarian" | "pescatarian";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type Allergen = "nuts" | "dairy" | "gluten" | "soy" | "shellfish" | "eggs";
export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack1" | "snack2" | "snack3";

export interface UserProfile {
  age: number;
  gender: Gender;
  heightCm: number;
  startWeightKg: number;
  targetWeightKg: number;
  timelineWeeks: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  dietPreference: DietPreference;
  allergies: Allergen[];
  mealsPerDay: 3 | 4 | 5 | 6;
  gymAccess: boolean;
  injuries: string[];
  experience: ExperienceLevel;
  workoutDaysPerWeek: number;
  workoutMinutesPerSession: number;
  preferredWorkoutTime: "morning" | "afternoon" | "evening";
  wakeTime: string;
  sleepTime: string;
}

export interface MacroSplit {
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface PlanParams {
  startDate: string; // ISO date
  durationDays: number;
  dailyCalories: number;
  macros: MacroSplit;
  tdee: number;
  bmr: number;
  dailyDeltaKcal: number; // negative = deficit
  hydrationMl: number;
  proteinPerKg: number;
  version: number;
  seed: number;
}

export type FoodCategory = "vegan" | "vegetarian" | "egg" | "fish" | "meat";

export interface MealItem {
  id: string;
  name: string;
  slot: MealSlot[];
  category: FoodCategory;
  allergens: Allergen[];
  kcalPerServing: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  servingDesc: string;
  recipe: string[];
  recipeUrl?: string;
  ytQuery: string;
  cuisine: string;
}

export interface PlannedMeal {
  slot: MealSlot;
  slotLabel: string;
  time: string;
  item: MealItem;
  portions: number; // scaling factor
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface ExerciseDef {
  id: string;
  name: string;
  muscle: string;
  equipment: "gym" | "home" | "both";
  met: number;
  type: "strength" | "cardio" | "mobility" | "core";
  variations: { beginner: string; intermediate: string; advanced: string };
  ytQuery: string;
  guideUrl: string;
  contraindications: string[]; // injury keywords that exclude this exercise
}

export interface PlannedExercise {
  def: ExerciseDef;
  sets: number;
  reps: string;
  restSec: number;
  durationMin: number;
  kcalBurned: number;
}

export interface DayWorkout {
  focus: string;
  isRest: boolean;
  exercises: PlannedExercise[];
  warmup: string[];
  cooldown: string[];
  totalKcal: number;
  totalMin: number;
}

export interface DayPlan {
  dayIndex: number;
  date: string;
  meals: PlannedMeal[];
  workout: DayWorkout;
  totalKcal: number;
  macros: MacroSplit;
  hydrationMl: number;
  tip: string;
}

export interface MealOverride {
  itemId?: string; // swapped meal
  portions?: number;
  skipped?: boolean;
}

export interface DayOverrides {
  meals?: Record<string, MealOverride>; // keyed by slot
  workoutSkipped?: boolean;
  workoutSwappedFocus?: string;
  extraActivityKcal?: number;
  extraActivityNote?: string;
}

export interface DailyLog {
  date: string;
  mealsEaten: string[]; // slots checked off
  workoutDone: boolean;
  waterMl: number;
  weightKg?: number;
  sleptHours?: number;
  mood?: 1 | 2 | 3 | 4 | 5;
  caloriesEaten: number;
  caloriesBurned: number;
}

export interface Badge {
  id: string;
  name: string;
  desc: string;
  icon: string;
  earnedOn?: string;
}

export interface ReminderSettings {
  meals: boolean;
  workout: boolean;
  hydration: boolean;
  sleep: boolean;
  weeklyCheckin: boolean;
  hydrationIntervalMin: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  ts: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  passHash: string;
  createdAt: string;
}

export interface UserData {
  profile: UserProfile | null;
  plan: PlanParams | null;
  overrides: Record<string, DayOverrides>; // keyed by date
  logs: Record<string, DailyLog>; // keyed by date
  badges: Badge[];
  reminders: ReminderSettings;
  chat: ChatMessage[];
  weighIns: { date: string; weightKg: number }[];
}

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (desk job, little exercise)",
  light: "Lightly active (1–3 workouts/week)",
  moderate: "Moderately active (3–5 workouts/week)",
  active: "Very active (6–7 workouts/week)",
  very_active: "Extremely active (physical job + training)",
};

export const GOAL_LABELS: Record<Goal, string> = {
  fat_loss: "Fat loss",
  muscle_gain: "Muscle gain",
  recomposition: "Body recomposition",
  maintenance: "Maintenance",
};

export const DIET_LABELS: Record<DietPreference, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  non_vegetarian: "Non-vegetarian",
  eggetarian: "Eggetarian",
  pescatarian: "Pescatarian",
};
