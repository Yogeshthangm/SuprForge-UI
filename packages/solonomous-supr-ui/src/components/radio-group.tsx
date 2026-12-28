"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group"
import { useId, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { SEL_CTA_CHECKED } from "../lib/selected-cta"

export interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  /** `appearance="segmented"` only: extra classes for this option's segment. */
  className?: string
  /** `appearance="segmented"` only: a native tooltip. */
  title?: string
  /** `appearance="segmented"` only: the accessible name when it differs from the visible label. */
  "aria-label"?: string
  /** `appearance="segmented"` only: a node after the label inside the segment (a count, a hint). */
  note?: ReactNode
}

export interface RadioGroupProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  options: RadioOption[]
  label?: string
  /** The accessible name when there is no visible `label`. */
  "aria-label"?: string
  orientation?: "vertical" | "horizontal"
  /**
   * `default`: radio circles with labels. `segmented` (Atlas Glass): the options are pills in one wrapping, rounded
   * track (no circle), the checked one with the CTA fill (SEL-CTA) and a bold label, keyboard focus as a 2 px outline.
   * Still `role="radio"` with arrow-key selection; Home and End select the first and last option. `orientation` and option `description` are ignored.
   */
  appearance?: "default" | "segmented"
  /** `appearance="segmented"` only: `none` draws no keyboard focus indicator on the options. Parity-only: it removes every focus indicator (WCAG 2.4.7), so prefer the default `outline`. */
  focus?: "outline" | "none"
  name?: string
  className?: string
}

export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  options,
  label,
  "aria-label": ariaLabel,
  orientation = "vertical",
  appearance = "default",
  focus = "outline",
  name,
  className,
}: RadioGroupProps) {
  const segmented = appearance === "segmented"
  const labelId = useId()
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label ? (
        <div id={labelId} className="font-control text-fg text-sm">
          {label}
        </div>
      ) : null}
      <BaseRadioGroup
        data-slot="radio-group"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(String(next))}
        onKeyDown={
          segmented
            ? (e) => {
                if (e.key !== "Home" && e.key !== "End") return
                const radios = Array.from(
                  e.currentTarget.querySelectorAll<HTMLElement>(
                    '[role="radio"]:not([data-disabled])'
                  )
                )
                const target = e.key === "Home" ? radios[0] : radios.at(-1)
                if (!target) return
                e.preventDefault()
                target.focus()
                target.click()
              }
            : undefined
        }
        className={
          segmented
            ? "bg-surface flex flex-wrap gap-1.5 rounded-[20px] border border-border p-1.5"
            : cn(
                "flex gap-2",
                orientation === "vertical"
                  ? "flex-col"
                  : "flex-row flex-wrap gap-4"
              )
        }
      >
        {options.map((option) =>
          segmented ? (
            <Radio.Root
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              title={option.title}
              aria-label={option["aria-label"]}
              className={cn(
                "flex-[1_1_auto] rounded-full px-3 py-1.5 text-center text-[13px] whitespace-nowrap",
                focus === "none"
                  ? "outline-none"
                  : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)",
                "data-[checked]:font-semibold",
                SEL_CTA_CHECKED,
                "data-[unchecked]:text-fg data-[unchecked]:hover:bg-surface-2 data-[unchecked]:font-medium",
                "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
                option.className
              )}
            >
              {option.label}
              {option.note}
            </Radio.Root>
          ) : (
            <label
              key={option.value}
              className={cn(
                "text-control-size flex cursor-pointer items-start gap-2 leading-[var(--sf-field-leading,calc(1.25/0.875))]",
                option.disabled && "cursor-not-allowed opacity-60"
              )}
            >
              <Radio.Root
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  // Top offset on the first text line: optional --sf-choice-offset (Atlas `calc(0.5lh - 0.5rem)` centres the
                  // 16 px radio on a 16 px / 1.5 line); unset = 2 px (mt-0.5) as before.
                  "rounded-pill border-control bg-surface mt-[var(--sf-choice-offset,calc(var(--spacing)*0.5))] inline-flex size-4 shrink-0 items-center justify-center border",
                  "ease-sf transition-colors duration-(--sf-duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "data-[checked]:border-accent-text"
                )}
              >
                <Radio.Indicator className="rounded-pill bg-accent-text size-2" />
              </Radio.Root>
              <span className="flex flex-col">
                <span className="text-fg">{option.label}</span>
                {option.description ? (
                  <span className="text-fg-muted text-xs">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </label>
          )
        )}
      </BaseRadioGroup>
    </div>
  )
}
