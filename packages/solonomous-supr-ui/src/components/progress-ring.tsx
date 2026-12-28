import type { ReactNode } from "react"

import { cn } from "../lib/cn"

/*
 * ProgressRing: a round gauge with a figure in the middle. A graphic (`role="img"`), not a control; for a bar use
 * Progress or Meter. From SuprOS (attendance/shift-ring).
 */

export interface ProgressRingProps {
  /** Share of the ring to fill, 0..1; null for no arc. */
  fraction: number | null
  /** The figure in the middle. */
  value: string
  /** The small line under the figure. */
  caption: string
  /** The accessible name, for example "Build: 3 of 5 steps done". */
  label: string
  className?: string
}

/** 112 px across, a 10 px stroke centred 5 px in from the edge. */
const SIZE = 112
const STROKE = 10
const R = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * R

export function ProgressRing({
  fraction,
  value,
  caption,
  label,
  className,
}: ProgressRingProps): ReactNode {
  const clamped =
    fraction === null
      ? null
      : Number.isFinite(fraction)
        ? Math.min(1, Math.max(0, fraction))
        : 0
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative grid size-28 shrink-0 place-items-center",
        className
      )}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 size-full"
      >
        {/* 12 o'clock first, then clockwise */}
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          <circle
            data-slot="ring-track"
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            strokeWidth={STROKE}
            className="stroke-track"
          />
          {clamped === null ? null : (
            <circle
              data-slot="ring-arc"
              data-fraction={String(clamped)}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
              // a round end of nothing would still draw a dot at 12 o'clock
              strokeOpacity={clamped === 0 ? 0 : 1}
              className="ease-sf stroke-accent transition-[stroke-dashoffset] duration-(--sf-duration-slow) motion-reduce:transition-none"
            />
          )}
        </g>
      </svg>
      <div
        aria-hidden="true"
        className="relative flex max-w-20 flex-col items-center text-center"
      >
        <span className="text-xl leading-tight font-semibold tabular-nums">
          {value}
        </span>
        <span className="text-fg-muted text-xs leading-tight">{caption}</span>
      </div>
    </div>
  )
}
