// Adapted from Stealth UI Donut Chart and Usage Meter in the supplied libraries.
import { useState } from "react";
import { statuses, type Booking } from "./bookings";
type DonutDatum = { label: string; value: number; color: string };
function arc(c: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) =>
    `${(c + r * Math.sin(a)).toFixed(2)} ${(c - r * Math.cos(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)}A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)}Z`;
}

// Every slice gets at least a visible sweep; the rest is shared out by value.
function layout(
  slices: DonutDatum[],
  sum: number,
  gap: number,
  minSweep: number,
  c: number,
  r0: number,
  r1: number,
) {
  const floor = slices.map((d) =>
    Math.max((d.value / (sum || 1)) * Math.PI * 2, minSweep),
  );
  const scale = (Math.PI * 2) / floor.reduce((s, v) => s + v, 0);
  let a = 0;
  return slices.map((d, i) => {
    const sweep = floor[i] * scale;
    const a0 = a + gap / 2;
    const a1 = a + sweep - gap / 2;
    a += sweep;
    return { ...d, i, a0, a1, d: arc(c, r0, r1, a0, Math.max(a0 + 0.001, a1)) };
  });
}

export type UsageSegment = { label: string; value: number };
export type UsageState = "ok" | "warning" | "over";

/** Totals and state for a quota, for when the numbers drive something other than the bar. */
export function getUsage({
  value,
  segments,
  max,
  warnAt = 0.8,
}: {
  value?: number;
  segments?: UsageSegment[];
  max: number;
  warnAt?: number;
}) {
  const used = segments
    ? segments.reduce((sum, s) => sum + Math.max(0, s.value), 0)
    : Math.max(0, value ?? 0);
  const ratio = max > 0 ? used / max : 0;
  const state: UsageState =
    ratio > 1 ? "over" : ratio >= warnAt ? "warning" : "ok";
  return {
    used,
    ratio,
    state,
    remaining: Math.max(0, max - used),
    over: Math.max(0, used - max),
  };
}
export function UsageMeter({ value, max }: { value: number; max: number }) {
  const { ratio } = getUsage({ value, max });
  return (
    <div className="mt-2 h-2 rounded-full bg-stone-100">
      <div
        className="h-full rounded-full bg-emerald-600 transition-all"
        style={{ width: ratio * 100 + "%" }}
      />
    </div>
  );
}
export function DonutChart({
  rows,
  select,
}: {
  rows: Booking[];
  select: (s: string) => void;
}) {
  const [hover, set] = useState("");
  const data = statuses.map((label, i) => ({
    label,
    color: ["#c29b55", "#8798ac", "#7e8161", "#499882", "#123f38", "#b96c58"][
      i
    ],
    value: rows.filter((x) => x.status === label).length,
  }));
  const slices = layout(
    data.filter((d) => d.value),
    rows.length,
    0.03,
    0.06,
    80,
    58,
    78,
  );
  return (
    <div className="flex items-center justify-around gap-5 flex-wrap">
      <svg width="160" height="160" aria-label="Requests by status">
        <circle
          cx="80"
          cy="80"
          r="68"
          fill="none"
          stroke="#eef2ef"
          strokeWidth="20"
        />
        {slices.map((d) => (
          <path
            key={d.label}
            d={d.d}
            fill={d.color}
            className="cursor-pointer"
            opacity={hover && hover !== d.label ? 0.35 : 1}
            onMouseEnter={() => set(d.label)}
            onMouseLeave={() => set("")}
            onClick={() => select(d.label)}
          />
        ))}
        <text x="80" y="82" fontSize="30" textAnchor="middle" fontWeight="700">
          {data.find((d) => d.label === hover)?.value ?? rows.length}
        </text>
        <text x="80" y="102" fontSize="12" textAnchor="middle">
          {hover || "Requests"}
        </text>
      </svg>
      <div className="grow">
        {data.map((d) => (
          <button
            key={d.label}
            onMouseEnter={() => set(d.label)}
            onMouseLeave={() => set("")}
            onClick={() => select(d.label)}
            className="flex items-center gap-2 w-full py-1 hover:underline"
          >
            <span
              className="size-2.5 rounded-full"
              style={{ background: d.color }}
            />
            {d.label}
            <b className="ml-auto">{d.value}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
