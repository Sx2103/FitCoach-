"use client";

import { useStore } from "@/lib/store";

export default function Toasts() {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;
  return (
    <div className="fixed right-4 top-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismissToast(t.id)}
          className="anim-toast flex items-start gap-3 rounded-xl border border-line bg-surface p-3 text-left shadow-lg shadow-black/10"
        >
          {t.icon && <span className="text-xl leading-none">{t.icon}</span>}
          <span className="min-w-0">
            <span className="block text-sm font-semibold">{t.title}</span>
            {t.body && <span className="block text-xs text-muted">{t.body}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}
