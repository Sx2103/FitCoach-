/**
 * AI coach brain. The /api/chat route uses Claude when ANTHROPIC_API_KEY is
 * configured; otherwise this deterministic coach answers from plan context so
 * the app remains fully functional offline.
 */

export interface CoachContext {
  name: string;
  goal: string;
  diet: string;
  currentWeightKg: number;
  targetWeightKg: number;
  timelineWeeks: number;
  dailyCalories: number;
  tdee: number;
  dailyDeltaKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  hydrationMl: number;
  experience: string;
  gymAccess: boolean;
  todayFocus: string;
  todayMeals: string[];
  streak: number;
}

export function coachSystemPrompt(ctx: CoachContext): string {
  return `You are FitCoach AI — a warm, evidence-based personal nutritionist, fitness coach and accountability partner inside a fitness app.

User context (live from their adaptive plan):
- Name: ${ctx.name} · Goal: ${ctx.goal} · Diet: ${ctx.diet} · Experience: ${ctx.experience} · Gym access: ${ctx.gymAccess ? "yes" : "no"}
- Weight: ${ctx.currentWeightKg} kg → target ${ctx.targetWeightKg} kg over ${ctx.timelineWeeks} weeks
- Daily target: ${ctx.dailyCalories} kcal (TDEE ${ctx.tdee}, ${ctx.dailyDeltaKcal <= 0 ? "deficit" : "surplus"} of ${Math.abs(ctx.dailyDeltaKcal)} kcal/day)
- Macros: ${ctx.proteinG}g protein / ${ctx.carbsG}g carbs / ${ctx.fatG}g fat · Water: ${ctx.hydrationMl} ml
- Today's workout: ${ctx.todayFocus} · Today's meals: ${ctx.todayMeals.join(", ")}
- Current streak: ${ctx.streak} days

Rules:
- Answer questions about nutrition, training, recovery, supplements and motivation. Personalize with the numbers above and explain the *why* behind recommendations.
- When the user can't follow a meal or workout, suggest practical alternatives matching their diet, equipment and calories.
- Keep answers concise (under ~180 words), friendly, with light structure. No medical diagnosis — refer to professionals for medical issues, injuries or eating disorders.`;
}

const pick = <T,>(arr: T[], seedStr: string): T =>
  arr[Math.abs(seedStr.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % arr.length];

export function localCoachReply(question: string, ctx: CoachContext): string {
  const q = question.toLowerCase();
  const deficit = ctx.dailyDeltaKcal <= 0;

  if (/(why|how).*(calorie|target|deficit|surplus|number)/.test(q) || /explain.*plan/.test(q)) {
    return `Great question! Your maintenance (TDEE) is about **${ctx.tdee} kcal** — what your body burns daily at your current weight and activity. To go from ${ctx.currentWeightKg} kg to ${ctx.targetWeightKg} kg in ${ctx.timelineWeeks} weeks, you need a ${deficit ? "deficit" : "surplus"} of about **${Math.abs(ctx.dailyDeltaKcal)} kcal/day**, giving your ${ctx.dailyCalories} kcal target. Protein is set at ${ctx.proteinG}g to ${deficit ? "protect muscle while losing fat" : "fuel muscle growth"}, and the rest is split between carbs (${ctx.carbsG}g) for training energy and fats (${ctx.fatG}g) for hormones. As you log weigh-ins, the plan recalibrates automatically — so the numbers always reflect *current* you, not day-one you. 🎯`;
  }

  if (/protein/.test(q)) {
    return `Your target is **${ctx.proteinG}g protein/day** — roughly ${Math.round(ctx.proteinG / 4)}g per meal across 4 eatings. Why? Protein preserves muscle in a deficit, has the highest satiety per calorie, and burns ~25% of its own calories during digestion. ${ctx.diet === "vegan" ? "Great vegan sources: tofu, tempeh, lentils, chickpeas, soy chunks, plant protein powder." : ctx.diet === "vegetarian" ? "Great sources for you: paneer, Greek yogurt, dal, whey protein, milk." : "Great sources: chicken breast, fish, eggs, Greek yogurt, dal, whey."} Spread it across the day rather than loading one meal — absorption and satiety both work better that way. 💪`;
  }

  if (/(can'?t|cannot|skip|miss|replace|alternative|swap).*(workout|gym|exercise|train)/.test(q) || /(workout|gym).*(can'?t|skip|alternative)/.test(q)) {
    return `No problem — adaptation beats perfection. Today is **${ctx.todayFocus}**. Options:\n\n1. **Short on time?** Do just 3 exercises, 2 sets each — 15 minutes still counts.\n2. **No equipment?** Swap to push-ups, squats, lunges, glute bridges and a plank (3 rounds).\n3. **Low energy?** A 25–30 min brisk walk burns 150–200 kcal and keeps the streak alive.\n\nUse the swap/skip buttons on the Plan page and your day recalculates automatically. One missed session never broke a plan — quitting after it does. 🔥`;
  }

  if (/(can'?t|don'?t like|hate|replace|alternative|swap).*(meal|food|eat|dish)/.test(q) || /(meal|food).*(alternative|swap|replace)/.test(q)) {
    return `Easy fix! On the **Plan page**, hit "🔄 Swap meal" on any meal — you'll get alternatives that match your ${ctx.diet} diet and the slot's calories, and the day's totals recalculate instantly. General rule for DIY swaps: match the protein first, then keep calories within ±50 kcal. Today you have: ${ctx.todayMeals.slice(0, 3).join(", ")}. Want a like-for-like idea? Tell me which meal you can't do.`;
  }

  if (/plateau|stuck|not losing|no progress|same weight/.test(q)) {
    return `Plateaus are normal — here's the science: as you lose weight, your TDEE drops, and water retention (stress, sodium, new training) masks fat loss for 1–3 weeks. Checklist:\n\n1. **Log honestly** for 7 days — untracked bites are the #1 cause.\n2. **Trust weekly averages**, not daily scale noise.\n3. **Keep logging weigh-ins** — the app already recalibrates your ${ctx.dailyCalories} kcal target as your weight changes.\n4. Sleep 7–9h; poor sleep raises hunger hormones ~15%.\n\nIf the weekly average hasn't moved in 3 weeks, we drop calories slightly or add 1,500 steps/day. You've got this. 📉`;
  }

  if (/supplement|creatine|whey|vitamin|omega/.test(q)) {
    return `Honest tiering for your goal (${ctx.goal}):\n\n**Worth it:** ${ctx.diet === "vegan" ? "plant protein powder" : "whey protein"} (convenience for your ${ctx.proteinG}g target), creatine monohydrate 3–5g/day (most-studied supplement, helps strength & lean mass), vitamin D3 if you get little sun.\n${ctx.diet === "vegan" || ctx.diet === "vegetarian" ? "**For your diet:** B12 and algae omega-3 are genuinely important.\n" : ""}\n**Skip:** fat burners, BCAAs (redundant with enough protein), detox teas.\n\nSupplements are the last 5% — food, training, sleep are the 95%. Check the Plan page for your personalized list. 💊`;
  }

  if (/motivat|give up|tired|lazy|hard|struggling|quit/.test(q)) {
    return pick(
      [
        `Hey ${ctx.name} — you've got a **${ctx.streak}-day streak**, and that's not luck, that's identity. Motivation is unreliable; systems aren't. Tonight, just do the *minimum*: one meal logged, ten minutes of movement. The skill you're actually building is returning after hard days. ${Math.abs(ctx.currentWeightKg - ctx.targetWeightKg)} kg is just ${Math.ceil(Math.abs(ctx.currentWeightKg - ctx.targetWeightKg) / 0.5)} ordinary weeks of showing up. You're closer than you feel. 🔥`,
        `Totally normal — week-${Math.max(Math.ceil(ctx.streak / 7), 2)} dip is real. Two reframes: (1) You don't need to *feel* motivated to act; action creates motivation, not the other way round. (2) Zoom out: you're ${ctx.currentWeightKg} kg heading to ${ctx.targetWeightKg} kg — every on-target day is a brick in that wall. Do today's easiest win first (even just water + one meal logged) and momentum follows. I'm here every day, no judgment. 💚`,
      ],
      question
    );
  }

  if (/sleep|recover|rest|sore/.test(q)) {
    return `Recovery is where results actually happen. Targets: **7–9h sleep** (under 7h raises ghrelin/hunger ~15% and cuts training output), 1–2 full rest days/week (already in your plan), and protein within a few hours of training. For soreness: light movement beats total rest — a 20-min walk, the mobility work on your rest days, and hydration (you're targeting ${(ctx.hydrationMl / 1000).toFixed(1)}L/day). Sore for 3+ days or sharp pain? Scale down and let me know — we'll adapt the plan. 😴`;
  }

  if (/water|hydrat/.test(q)) {
    return `Your target is **${(ctx.hydrationMl / 1000).toFixed(1)} L/day** (~35ml per kg of bodyweight). Why it matters: even 2% dehydration cuts strength and focus, and thirst often masquerades as hunger — half the "snacky" feeling is solved by a glass of water. Hacks: 500ml right after waking, a glass before each meal, and the app's hydration reminders (Profile → Reminders). The +250/+500ml buttons on the dashboard make logging one-tap. 💧`;
  }

  if (/(lose|burn).*(fat|weight)|cut/.test(q)) {
    return `Fat loss = sustained calorie deficit, full stop — and yours is engineered at **${Math.abs(ctx.dailyDeltaKcal)} kcal/day**, which projects ~${Math.abs(Math.round(((ctx.dailyDeltaKcal * 7) / 7700) * 100) / 100)} kg/week. The pillars in order of impact:\n1. Hit ${ctx.dailyCalories} kcal (log meals — it works).\n2. Hit ${ctx.proteinG}g protein (muscle retention + satiety).\n3. Train ${ctx.todayFocus !== "Rest & recovery" ? "as planned" : "on your scheduled days"} to keep muscle.\n4. Walk more — steps are stealth cardio.\n5. Sleep 7–9h.\n\nNo magic foods, no fasted-cardio sorcery — just consistent inputs the app tracks for you. 🎯`;
  }

  if (/muscle|gain|bulk|stronger|strength/.test(q)) {
    return `Building muscle needs three inputs: **progressive overload** (add a rep or small weight most weeks — your plan rotates ${ctx.gymAccess ? "gym" : "home"} exercises with ${ctx.experience} variations), **protein** (${ctx.proteinG}g/day target), and **calories** (${ctx.dailyCalories} kcal — ${deficit ? "you're in a deficit, so expect strength gains and recomposition rather than max muscle growth" : "your surplus funds new tissue"}). Expect ~0.25–0.5% bodyweight of muscle/month as a ${ctx.experience}. Track lifts: if reps go up over weeks, it's working. 💪`;
  }

  if (/hello|hi |hey|^hi$|^hey$/.test(q)) {
    return `Hey ${ctx.name}! 👋 I'm your coach — ask me anything about your nutrition (${ctx.dailyCalories} kcal target), today's ${ctx.todayFocus} workout, supplements, recovery, or just tell me how you're feeling. I can also suggest swaps if a meal or workout doesn't fit your day.`;
  }

  return `Here's where you stand, ${ctx.name}: **${ctx.currentWeightKg} kg → ${ctx.targetWeightKg} kg**, eating ${ctx.dailyCalories} kcal/day (${deficit ? `${Math.abs(ctx.dailyDeltaKcal)} kcal deficit` : `${ctx.dailyDeltaKcal} kcal surplus`}) with ${ctx.proteinG}g protein. Today: ${ctx.todayFocus}.\n\nI can help with:\n• "Why is my calorie target ${ctx.dailyCalories}?"\n• "I can't do today's workout — alternatives?"\n• "High-protein ${ctx.diet} snack ideas"\n• "I'm stuck at the same weight"\n\nWhat's on your mind?`;
}
