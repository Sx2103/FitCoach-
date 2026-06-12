# FitCoach AI ⚡

An AI-powered fitness, nutrition & weight-management web app — a personal
nutritionist, fitness coach and accountability partner in one. Built with
Next.js 16, React 19, TypeScript and Tailwind CSS v4.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Optionally copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY` to
power the AI coach with Claude. Without a key, a built-in deterministic coach
answers from your live plan context, so everything works offline.

## What it does

**Onboarding** captures age, gender, height, weight, target weight & timeline,
activity level, goal (fat loss / muscle gain / recomposition / maintenance),
dietary preference, allergies, meals/day, gym access, injuries, experience
level and daily schedule — with a live preview of your computed plan.

**Plan engine** (`src/lib/engine.ts`, `src/lib/planner.ts`)
- BMR via Mifflin-St Jeor → TDEE via activity multipliers
- Daily calorie target derived from the weight delta and timeline, clamped to
  safe rates (≤1% bodyweight/week loss, ≤500 kcal surplus, intake floors)
- Goal-aware macro split (protein g/kg), hydration target (35 ml/kg)
- Deterministic day-wise generation for the entire program: rotating
  non-repetitive meals (diet- and allergy-filtered, portion-scaled to per-slot
  calorie budgets, with recipes + YouTube/recipe links) and a workout split
  matched to days/week, gym access, experience and injuries (sets, reps, rest,
  per-exercise calorie estimates, beginner/intermediate/advanced variations,
  warm-up/cool-down and rest-day mobility)

**Adaptive planning** — swapping a meal, adjusting portions, editing goals or
logging a weigh-in recalculates calories, macros, deficit and the remaining
plan instantly (plan version increments; only overrides are stored, days are
regenerated deterministically from a seed).

**AI coach** — floating chat on every page. `/api/chat` sends the user's live
plan context to Claude when `ANTHROPIC_API_KEY` is set, with a rule-based
fallback (`src/lib/coach.ts`) that explains the why behind targets, suggests
meal/workout alternatives, and handles motivation, plateaus, supplements,
sleep and hydration questions.

**Progress & motivation** — animated calorie ring and shimmer progress bars,
weight trend chart with projection to goal, 7-day intake vs target bars,
macro/meal/workout adherence, streaks, 12 achievement badges with confetti
celebrations, daily insights, weekly review and a 14-day habit tracker.

**Reminders** — configurable in-app (and browser-notification) nudges for
meals, workouts, hydration, sleep and a Sunday weekly check-in.

Plus: email/password auth (SHA-256 hashed, localStorage-backed), dark/light
mode, mobile-first responsive UI with bottom navigation.

## Architecture notes

- `src/lib/storage.ts` is the single persistence seam — swap localStorage for
  a REST/DB adapter without touching app code.
- `src/lib/store.tsx` is the central client store (auth, logs, overrides,
  badges, toasts, confetti) with a ref-backed write path safe for rapid
  successive updates.
- Day plans are pure functions of `(profile, planParams, dayIndex, overrides)`
  — nothing per-day is persisted except user edits, so a 52-week plan costs
  nothing to store and recalculates in real time.
- `src/app/api/chat/route.ts` is the only server dependency; everything else
  is static-exportable.

> FitCoach AI provides general fitness guidance, not medical advice.
