"use client"

import { Meter as BaseMeter } from "@base-ui/react/meter"

import { cn } from "../lib/cn"

export interface MeterProps {
  value: number
  min?: number
  max?: number
  label: string
  /**
   * The value text, shown and read out. Default: "<value> of <max>" when `min` is 0, otherwise the percentage of the
   * range ("40%"). The value is clamped to [min, max] first.
   */
  valueLabel?: (value: number, max: number) => string
  tone?: "accent" | "success" | "warning" | "danger"
  className?: string
}

const TONE = {
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
} as const

/** A gauge for a share or occupancy within a known range. For task progress use `Progress`. */
export function Meter({
  value,
  min = 0,
  max = 100,
  label,
  valueLabel,
  tone = "accent",
  className,
}: MeterProps) {
  const hi = Math.max(min, max)
  const clamped = Number.isFinite(value) ? Math.min(hi, Math.max(min, value)) : min
  const text = valueLabel
    ? valueLabel(clamped, hi)
    : min === 0
      ? `${clamped} of ${hi}`
      : `${hi === min ? 0 : Math.round(((clamped - min) / (hi - min)) * 100)}%`
  return (
    <BaseMeter.Root
      value={clamped}
      min={min}
      max={hi}
      aria-valuetext={text}
      data-slot="meter"
      data-tone={tone}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between text-xs">
        <BaseMeter.Label className="text-fg font-medium">{label}</BaseMeter.Label>
        <span className="text-fg-muted tabular-nums">{text}</span>
      </div>
      <BaseMeter.Track className="rounded-pill bg-track h-1.5 w-full overflow-hidden">
        <BaseMeter.Indicator
          className={cn("rounded-pill h-full", TONE[tone])}
        />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}
