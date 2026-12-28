"use client"

import { Progress as BaseProgress } from "@base-ui/react/progress"

import { cn } from "../lib/cn"

export interface ProgressProps {
  value: number | null
  max?: number
  label?: string
  /** The accessible name when there is no visible `label`. */
  "aria-label"?: string
  className?: string
}

export function Progress({
  value,
  max = 100,
  label,
  "aria-label": ariaLabel,
  className,
}: ProgressProps) {
  return (
    <BaseProgress.Root
      value={value}
      max={max}
      {...(!label && ariaLabel ? { "aria-label": ariaLabel } : {})}
      className={cn("flex w-full flex-col gap-1.5", className)}
      data-slot="progress"
    >
      {label ? (
        <div className="flex items-center justify-between text-xs">
          <BaseProgress.Label className="text-fg font-medium">
            {label}
          </BaseProgress.Label>
          <BaseProgress.Value className="text-fg-muted tabular-nums" />
        </div>
      ) : null}
      {/* Track height: optional --sf-progress-h (Atlas 8 px = ui-v4 `.ui-v4-progress--md`); unset = h-1.5 (6 px) as before. */}
      <BaseProgress.Track className="rounded-pill bg-track h-[var(--sf-progress-h,calc(var(--spacing)*1.5))] w-full overflow-hidden">
        <BaseProgress.Indicator className="rounded-pill h-full bg-accent transition-[width] duration-(--sf-duration-base)" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
