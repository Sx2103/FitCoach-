"use client";

import { useStore } from "@/lib/store";

export default function BadgeCelebration() {
  const { newBadge, clearNewBadge } = useStore();
  if (!newBadge) return null;
  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 p-4"
      onClick={clearNewBadge}
    >
      <div
        className="anim-pop w-full max-w-xs rounded-2xl border border-line bg-surface p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="anim-float mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 text-5xl">
          {newBadge.icon}
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Badge unlocked
        </p>
        <h3 className="mt-1 text-xl font-bold">{newBadge.name}</h3>
        <p className="mt-1 text-sm text-muted">{newBadge.desc}</p>
        <button
          onClick={clearNewBadge}
          className="mt-5 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-strong"
        >
          Keep going 🚀
        </button>
      </div>
    </div>
  );
}
