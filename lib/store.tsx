"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { evaluateBadges, computeStreak } from "./badges";
import {
  buildPlanParams,
  daysBetween,
  recalibratePlan,
  todayISO,
} from "./engine";
import { sha256, storageGet, storageRemove, storageSet } from "./storage";
import {
  AppUser,
  Badge,
  ChatMessage,
  DailyLog,
  DayOverrides,
  ReminderSettings,
  UserData,
  UserProfile,
} from "./types";

const DEFAULT_REMINDERS: ReminderSettings = {
  meals: true,
  workout: true,
  hydration: true,
  sleep: true,
  weeklyCheckin: true,
  hydrationIntervalMin: 90,
};

const EMPTY_DATA: UserData = {
  profile: null,
  plan: null,
  overrides: {},
  logs: {},
  badges: [],
  reminders: DEFAULT_REMINDERS,
  chat: [],
  weighIns: [],
};

export interface Toast {
  id: number;
  title: string;
  body?: string;
  icon?: string;
}

interface StoreCtx {
  ready: boolean;
  user: AppUser | null;
  data: UserData;
  streak: number;
  currentWeightKg: number;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => void;
  saveProfile: (profile: UserProfile) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  setOverride: (date: string, patch: Partial<DayOverrides>) => void;
  logFor: (date: string) => DailyLog;
  toggleMeal: (date: string, slot: string, kcal: number) => void;
  setWorkoutDone: (date: string, done: boolean, kcalBurned: number) => void;
  addWater: (date: string, ml: number) => void;
  logWeight: (weightKg: number) => void;
  setReminders: (r: ReminderSettings) => void;
  pushChat: (msg: Omit<ChatMessage, "ts">) => void;
  clearChat: () => void;
  toasts: Toast[];
  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
  confettiKey: number;
  fireConfetti: () => void;
  newBadge: Badge | null;
  clearNewBadge: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);

function defaultLog(date: string): DailyLog {
  return {
    date,
    mealsEaten: [],
    workoutDone: false,
    waterMl: 0,
    caloriesEaten: 0,
    caloriesBurned: 0,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [data, setData] = useState<UserData>(EMPTY_DATA);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confettiKey, setConfettiKey] = useState(0);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);
  const toastId = useRef(1);
  const dataRef = useRef(data);

  // hydrate session on mount — intentional one-time localStorage read
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const sessionId = storageGet<string | null>("session", null);
    if (sessionId) {
      const users = storageGet<AppUser[]>("users", []);
      const u = users.find((x) => x.id === sessionId) ?? null;
      setUser(u);
      if (u) {
        const d = storageGet<UserData>(`data:${u.id}`, EMPTY_DATA);
        setData(d);
        dataRef.current = d;
      }
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const persist = useCallback(
    (next: UserData, u: AppUser | null = user) => {
      dataRef.current = next;
      setData(next);
      if (u) storageSet(`data:${u.id}`, next);
    },
    [user]
  );

  const pushToast = useCallback((t: Omit<Toast, "id">) => {
    const id = toastId.current++;
    setToasts((prev) => [...prev.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 6000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const fireConfetti = useCallback(() => setConfettiKey((k) => k + 1), []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<string | null> => {
      const users = storageGet<AppUser[]>("users", []);
      if (users.some((u) => u.email.toLowerCase() === email.toLowerCase()))
        return "An account with this email already exists.";
      if (password.length < 6) return "Password must be at least 6 characters.";
      const u: AppUser = {
        id: crypto.randomUUID(),
        name,
        email,
        passHash: await sha256(password),
        createdAt: new Date().toISOString(),
      };
      storageSet("users", [...users, u]);
      storageSet("session", u.id);
      setUser(u);
      dataRef.current = EMPTY_DATA;
      setData(EMPTY_DATA);
      storageSet(`data:${u.id}`, EMPTY_DATA);
      return null;
    },
    []
  );

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    const users = storageGet<AppUser[]>("users", []);
    const u = users.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (!u) return "No account found with this email.";
    if (u.passHash !== (await sha256(password))) return "Incorrect password.";
    storageSet("session", u.id);
    setUser(u);
    const d = storageGet<UserData>(`data:${u.id}`, EMPTY_DATA);
    dataRef.current = d;
    setData(d);
    return null;
  }, []);

  const logout = useCallback(() => {
    storageRemove("session");
    setUser(null);
    dataRef.current = EMPTY_DATA;
    setData(EMPTY_DATA);
  }, []);

  const currentWeightKg = useMemo(() => {
    if (data.weighIns.length) return data.weighIns[data.weighIns.length - 1].weightKg;
    return data.profile?.startWeightKg ?? 0;
  }, [data]);

  const streak = useMemo(() => computeStreak(data, todayISO()), [data]);

  const checkBadges = useCallback(
    (next: UserData): UserData => {
      if (!next.profile || !next.plan) return next;
      const updated = evaluateBadges(next, next.profile, todayISO(), next.plan.hydrationMl);
      if (updated.length > next.badges.length) {
        const fresh = updated.find((b) => !next.badges.some((o) => o.id === b.id));
        if (fresh) {
          setNewBadge(fresh);
          setConfettiKey((k) => k + 1);
        }
      }
      return { ...next, badges: updated };
    },
    []
  );

  const saveProfile = useCallback(
    (profile: UserProfile) => {
      const d = dataRef.current;
      const plan = buildPlanParams(profile, todayISO(), profile.startWeightKg, d.plan?.version ?? 0);
      const weighIns = d.weighIns.length
        ? d.weighIns
        : [{ date: todayISO(), weightKg: profile.startWeightKg }];
      persist({ ...d, profile, plan, weighIns });
    },
    [persist]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      const d = dataRef.current;
      if (!d.profile || !d.plan) return;
      const profile = { ...d.profile, ...patch };
      // adaptive recalculation for the remaining duration
      const plan = recalibratePlan(profile, d.plan, currentWeightKg, todayISO());
      persist({ ...d, profile, plan });
      pushToast({
        icon: "🔄",
        title: "Plan recalculated",
        body: `New target: ${plan.dailyCalories} kcal/day · ${plan.macros.proteinG}g protein`,
      });
    },
    [persist, currentWeightKg, pushToast]
  );

  const setOverride = useCallback(
    (date: string, patch: Partial<DayOverrides>) => {
      const d = dataRef.current;
      const cur = d.overrides[date] ?? {};
      const next = {
        ...d,
        overrides: {
          ...d.overrides,
          [date]: { ...cur, ...patch, meals: { ...cur.meals, ...patch.meals } },
        },
      };
      persist(next);
    },
    [persist]
  );

  const logFor = useCallback(
    (date: string): DailyLog => data.logs[date] ?? defaultLog(date),
    [data]
  );

  const mutateLog = useCallback(
    (date: string, fn: (l: DailyLog) => DailyLog) => {
      const d = dataRef.current;
      const log = fn(d.logs[date] ?? defaultLog(date));
      const next = checkBadges({ ...d, logs: { ...d.logs, [date]: log } });
      persist(next);
    },
    [persist, checkBadges]
  );

  const toggleMeal = useCallback(
    (date: string, slot: string, kcal: number) => {
      mutateLog(date, (l) => {
        const eaten = l.mealsEaten.includes(slot);
        return {
          ...l,
          mealsEaten: eaten ? l.mealsEaten.filter((s) => s !== slot) : [...l.mealsEaten, slot],
          caloriesEaten: Math.max(l.caloriesEaten + (eaten ? -kcal : kcal), 0),
        };
      });
    },
    [mutateLog]
  );

  const setWorkoutDone = useCallback(
    (date: string, done: boolean, kcalBurned: number) => {
      mutateLog(date, (l) => ({
        ...l,
        workoutDone: done,
        caloriesBurned: done ? l.caloriesBurned + kcalBurned : Math.max(l.caloriesBurned - kcalBurned, 0),
      }));
      if (done) {
        setConfettiKey((k) => k + 1);
        pushToast({ icon: "💪", title: "Workout complete!", body: `~${kcalBurned} kcal burned. Great work.` });
      }
    },
    [mutateLog, pushToast]
  );

  const addWater = useCallback(
    (date: string, ml: number) => {
      mutateLog(date, (l) => ({ ...l, waterMl: Math.max(l.waterMl + ml, 0) }));
    },
    [mutateLog]
  );

  const logWeight = useCallback(
    (weightKg: number) => {
      const d = dataRef.current;
      if (!d.profile || !d.plan) return;
      const today = todayISO();
      const weighIns = [...d.weighIns.filter((w) => w.date !== today), { date: today, weightKg }];
      weighIns.sort((a, b) => a.date.localeCompare(b.date));
      const log = { ...(d.logs[today] ?? defaultLog(today)), weightKg };
      // adaptive recalibration based on real progress
      const plan = recalibratePlan(d.profile, d.plan, weightKg, today);
      const delta = plan.dailyCalories - d.plan.dailyCalories;
      const next = checkBadges({
        ...d,
        weighIns,
        logs: { ...d.logs, [today]: log },
        plan,
      });
      persist(next);
      pushToast({
        icon: "⚖️",
        title: "Weight logged — plan adapted",
        body:
          Math.abs(delta) >= 25
            ? `Daily target ${delta > 0 ? "raised" : "lowered"} to ${plan.dailyCalories} kcal based on your progress.`
            : `You're tracking well — target stays at ${plan.dailyCalories} kcal.`,
      });
    },
    [persist, checkBadges, pushToast]
  );

  const setReminders = useCallback(
    (r: ReminderSettings) => persist({ ...data, reminders: r }),
    [data, persist]
  );

  const pushChat = useCallback(
    (msg: Omit<ChatMessage, "ts">) => {
      const cur = dataRef.current;
      persist({ ...cur, chat: [...cur.chat.slice(-60), { ...msg, ts: Date.now() }] });
    },
    [persist]
  );

  const clearChat = useCallback(() => persist({ ...data, chat: [] }), [data, persist]);

  const clearNewBadge = useCallback(() => setNewBadge(null), []);

  const value: StoreCtx = {
    ready,
    user,
    data,
    streak,
    currentWeightKg,
    register,
    login,
    logout,
    saveProfile,
    updateProfile,
    setOverride,
    logFor,
    toggleMeal,
    setWorkoutDone,
    addWater,
    logWeight,
    setReminders,
    pushChat,
    clearChat,
    toasts,
    pushToast,
    dismissToast,
    confettiKey,
    fireConfetti,
    newBadge,
    clearNewBadge,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function planDayIndexFor(startDate: string, date: string): number {
  return daysBetween(startDate, date);
}
