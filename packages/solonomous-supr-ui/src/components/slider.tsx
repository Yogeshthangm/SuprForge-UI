"use client"

import { Slider as BaseSlider } from "@base-ui/react/slider"

import { cn } from "../lib/cn"

export interface SliderProps {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Visible label; it also names the slider. */
  label?: string
  /** The accessible name when there is no visible `label`. One of the two is needed. */
  "aria-label"?: string
  disabled?: boolean
  className?: string
}

export function Slider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  "aria-label": ariaLabel,
  disabled,
  className,
}: SliderProps) {
  return (
    <BaseSlider.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? min : undefined)}
      onValueChange={(next) =>
        onValueChange?.(Array.isArray(next) ? (next[0] ?? min) : next)
      }
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className={cn("flex w-full flex-col gap-2", className)}
    >
      {label ? (
        <div className="flex items-center justify-between text-sm">
          <BaseSlider.Label className="font-control text-fg">
            {label}
          </BaseSlider.Label>
          <BaseSlider.Value className="text-fg-muted tabular-nums" />
        </div>
      ) : null}
      <BaseSlider.Control className="flex h-5 w-full touch-none items-center select-none data-[disabled]:opacity-50">
        <BaseSlider.Track className="rounded-pill bg-track h-1.5 w-full">
          <BaseSlider.Indicator className="rounded-pill bg-accent-text" />
          <BaseSlider.Thumb
            aria-label={label ?? ariaLabel}
            className="rounded-pill bg-surface shadow-1 border-accent-text block size-4 border-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  )
}
