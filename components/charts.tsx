"use client";

import React from "react";

/** Animated horizontal progress bar with shimmer when active. */
export function ProgressBar({
  value,
  max,
  label,
  sub,
  color,
}: {
  value: number;
  max: number;
  label?: string;
  sub?: string;
  color?: string;
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <div>
      {(label || sub) && (
        <div className="mb-1.5 flex items-baseline justify-between text-sm">
          <span className="font-semibold">{label}</span>
          <span className="text-xs text-muted">{sub}</span>
        </div>
      )}
      <div className="h-3 overflow-hidden rounded-full bg-surface-2">
        <div
          className={color ? "h-full rounded-full transition-all duration-700" : "progress-shimmer h-full rounded-full transition-all duration-700"}
          style={{ width: `${pct}%`, ...(color ? { background: color } : {}) }}
        />
      </div>
    </div>
  );
}

/** Circular progress ring. */
export function Ring({
  pct,
  size = 120,
  stroke = 10,
  color = "var(--primary)",
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(pct, 0), 100);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (clamped / 100) * c}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/** Weight trend line chart: actual weigh-ins + projected path to goal. */
export function WeightChart({
  points,
  projection,
  targetKg,
  height = 200,
}: {
  points: { date: string; weightKg: number }[];
  projection: { date: string; weightKg: number }[];
  targetKg: number;
  height?: number;
}) {
  const W = 600;
  const H = height;
  const pad = { l: 38, r: 12, t: 14, b: 22 };

  const all = [...points, ...projection];
  if (all.length === 0) return null;
  const weights = [...all.map((p) => p.weightKg), targetKg];
  const minW = Math.floor(Math.min(...weights) - 1);
  const maxW = Math.ceil(Math.max(...weights) + 1);
  const dates = all.map((p) => p.date).sort();
  const minD = new Date(dates[0]).getTime();
  const maxD = Math.max(new Date(dates[dates.length - 1]).getTime(), minD + 86400000);

  const x = (d: string) => pad.l + ((new Date(d).getTime() - minD) / (maxD - minD)) * (W - pad.l - pad.r);
  const y = (w: number) => pad.t + ((maxW - w) / (maxW - minW)) * (H - pad.t - pad.b);

  const path = (pts: { date: string; weightKg: number }[]) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.date).toFixed(1)},${y(p.weightKg).toFixed(1)}`).join(" ");

  const yTicks = [minW, (minW + maxW) / 2, maxW];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Weight trend chart">
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray="4 4" />
          <text x={4} y={y(t) + 4} fontSize="11" fill="var(--muted)">{Math.round(t * 10) / 10}</text>
        </g>
      ))}
      {/* target line */}
      <line x1={pad.l} x2={W - pad.r} y1={y(targetKg)} y2={y(targetKg)} stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x={W - pad.r - 4} y={y(targetKg) - 5} fontSize="11" fill="var(--accent)" textAnchor="end">
        goal {targetKg} kg
      </text>
      {/* projection */}
      {projection.length > 1 && (
        <path d={path(projection)} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.7" />
      )}
      {/* actual */}
      {points.length > 1 && <path d={path(points)} fill="none" stroke="var(--primary)" strokeWidth="2.5" />}
      {points.map((p) => (
        <circle key={p.date} cx={x(p.date)} cy={y(p.weightKg)} r="3.5" fill="var(--primary)" stroke="var(--surface)" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/** Last-N-days bar chart comparing intake vs target. */
export function CalorieBars({
  days,
  target,
  height = 160,
}: {
  days: { date: string; eaten: number; burned: number }[];
  target: number;
  height?: number;
}) {
  const W = 600;
  const H = height;
  const pad = { l: 38, r: 8, t: 10, b: 22 };
  const maxV = Math.max(target * 1.3, ...days.map((d) => d.eaten), 1);
  const bw = (W - pad.l - pad.r) / days.length;
  const y = (v: number) => pad.t + (1 - v / maxV) * (H - pad.t - pad.b);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Calories vs target">
      <line x1={pad.l} x2={W - pad.r} y1={y(target)} y2={y(target)} stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x={4} y={y(target) + 4} fontSize="11" fill="var(--accent)">{target}</text>
      {days.map((d, i) => {
        const over = d.eaten > target * 1.05;
        return (
          <g key={d.date}>
            <rect
              x={pad.l + i * bw + bw * 0.18}
              y={y(d.eaten)}
              width={bw * 0.64}
              height={Math.max(H - pad.b - y(d.eaten), 0)}
              rx="4"
              fill={over ? "var(--warn)" : "var(--primary)"}
              opacity={d.eaten === 0 ? 0.25 : 0.9}
            />
            <text x={pad.l + i * bw + bw / 2} y={H - 6} fontSize="10" fill="var(--muted)" textAnchor="middle">
              {d.date.slice(8)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
