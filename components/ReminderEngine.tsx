"use client";

import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { todayISO } from "@/lib/engine";

/**
 * Client-side reminder scheduler: meal / workout / hydration / sleep nudges
 * surfaced as in-app toasts (and browser notifications when permitted).
 */
export default function ReminderEngine() {
  const { user, data, pushToast, logFor } = useStore();
  const fired = useRef<Set<string>>(new Set());
  const lastHydration = useRef(0);

  useEffect(() => {
    if (!user || !data.profile || !data.plan) return;
    const r = data.reminders;

    const notify = (key: string, title: string, body: string, icon: string) => {
      const stamp = `${todayISO()}:${key}`;
      if (fired.current.has(stamp)) return;
      fired.current.add(stamp);
      pushToast({ title, body, icon });
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification(title, { body });
        } catch {
          // notifications unsupported in this context
        }
      }
    };

    const check = () => {
      const now = new Date();
      const hm = now.getHours() + now.getMinutes() / 60;
      const log = logFor(todayISO());
      const wake = parseInt(data.profile!.wakeTime.split(":")[0] || "7", 10);
      const sleep = parseInt(data.profile!.sleepTime.split(":")[0] || "23", 10);

      if (r.meals) {
        const slots: [string, number][] = [
          ["breakfast", wake + 1],
          ["lunch", 13],
          ["dinner", Math.max(sleep - 3, 19)],
        ];
        for (const [slot, hour] of slots) {
          if (hm >= hour && hm < hour + 1 && !log.mealsEaten.includes(slot)) {
            notify(`meal-${slot}`, "Meal time 🍽️", `Your ${slot} is scheduled now — check today's plan.`, "🍽️");
          }
        }
      }
      if (r.workout && !log.workoutDone) {
        const wHour =
          data.profile!.preferredWorkoutTime === "morning"
            ? wake + 1
            : data.profile!.preferredWorkoutTime === "afternoon"
              ? 15
              : 18;
        if (hm >= wHour && hm < wHour + 1) {
          notify("workout", "Workout time 💪", "Your session is scheduled now. Future you says thanks.", "💪");
        }
      }
      if (lastHydration.current === 0) lastHydration.current = Date.now();
      if (r.hydration && Date.now() - lastHydration.current > r.hydrationIntervalMin * 60000) {
        lastHydration.current = Date.now();
        if (log.waterMl < data.plan!.hydrationMl && hm > wake && hm < sleep) {
          pushToast({ title: "Hydration check 💧", body: `${log.waterMl} / ${data.plan!.hydrationMl} ml today. Grab a glass!`, icon: "💧" });
        }
      }
      if (r.sleep && hm >= sleep - 0.5 && hm < sleep + 0.5) {
        notify("sleep", "Wind down 😴", "Bedtime in ~30 min. Good sleep = better recovery and easier fat loss.", "😴");
      }
      if (r.weeklyCheckin && now.getDay() === 0 && hm >= 10 && hm < 11) {
        notify("checkin", "Weekly check-in 📋", "Log your weight and review your weekly progress.", "📋");
      }
    };

    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, [user, data, pushToast, logFor]);

  return null;
}
