"use client"

import { NumberField as BaseNumberField } from "@base-ui/react/number-field"
import { Minus, Plus } from "lucide-react"

import { cn } from "../lib/cn"
import { NUMBER_MAX_DIGITS } from "../lib/field-rules"
import type { ControlSize } from "./input"

export type NumberFieldFormat = "number" | "currency" | "percent"

export interface NumberFieldProps {
  /** The number, or null when the box is empty. */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** "currency" is INR in `en-IN` grouping (two places); "percent" is 0-100 shown with a % suffix (two places). */
  format?: NumberFieldFormat
  /** Default false for "number", two places for "currency" and "percent". */
  allowDecimals?: boolean
  name?: string
  id?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  placeholder?: string
  className?: string
  controlSize?: ControlSize
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean | "true" | "false"
  "aria-required"?: boolean | "true" | "false"
}

const LIMIT = 10 ** NUMBER_MAX_DIGITS - 1

const HEIGHT: Record<ControlSize | "default", string> = {
  default: "h-field-md text-control-size",
  xs: "h-7 text-[13px]",
  sm: "h-9 text-[13px]",
  md: "h-10 text-[14px]",
  lg: "h-11 text-[14px]",
}

const STEP_BUTTON =
  "text-fg-muted hover:text-fg inline-flex h-full w-9 shrink-0 items-center justify-center outline-none " +
  "focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"

/**
 * NumberField: a typed number box over Base UI `NumberField` with Decrease / Increase buttons. The box is a text input
 * (Base UI renders `type="text"` with `inputMode` numeric or decimal, never `type="number"`) that refuses letters as
 * typed and pasted, and the value is a `number | null`. Integer by default; `format="currency"` is INR with `en-IN`
 * grouping and two places; `format="percent"` is 0-100 (not 0-1), two places, with a % suffix.
 */
export function NumberField({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  format = "number",
  allowDecimals,
  name,
  id,
  disabled,
  readOnly,
  required,
  placeholder,
  className,
  controlSize,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
}: NumberFieldProps) {
  const decimals = allowDecimals ?? format !== "number"
  const lo = Math.max(min ?? (format === "percent" ? 0 : -LIMIT), -LIMIT)
  const hi = Math.min(max ?? (format === "percent" ? 100 : LIMIT), LIMIT)
  const intl: Intl.NumberFormatOptions =
    format === "currency"
      ? {
          style: "currency",
          currency: "INR",
          minimumFractionDigits: decimals ? 2 : 0,
          maximumFractionDigits: decimals ? 2 : 0,
        }
      : {
          minimumFractionDigits: 0,
          maximumFractionDigits: decimals ? 2 : 0,
        }
  return (
    <BaseNumberField.Root
      data-slot="number-field"
      {...(value !== undefined ? { value } : {})}
      defaultValue={defaultValue}
      onValueChange={(next) =>
        onValueChange?.(
          next === null || Number.isFinite(next)
            ? next === null
              ? null
              : Math.min(Math.max(next, lo), hi)
            : null
        )
      }
      min={lo}
      max={hi}
      step={step}
      format={intl}
      locale="en-IN"
      name={name}
      id={id}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      className={className}
    >
      <BaseNumberField.Group
        className={cn(
          "border-control text-fg flex w-full items-stretch overflow-hidden border bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))]",
          "rounded-[var(--sf-radius-field,var(--sf-radius-control))] shadow-[var(--sf-field-shadow,0_0_#0000)]",
          "ease-sf transition-[border-color,box-shadow] duration-(--sf-duration-fast)",
          "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring",
          "has-[[aria-invalid=true]]:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]",
          "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          HEIGHT[controlSize ?? "default"]
        )}
      >
        <BaseNumberField.Decrement
          aria-label="Decrease"
          className={STEP_BUTTON}
        >
          <Minus aria-hidden="true" className="size-4" />
        </BaseNumberField.Decrement>
        <BaseNumberField.Input
          data-slot="input"
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          className="placeholder:text-fg-subtle min-w-0 flex-1 bg-transparent px-2 text-center outline-none disabled:cursor-not-allowed"
        />
        {format === "percent" ? (
          <span
            aria-hidden="true"
            className="text-fg-muted flex items-center pe-1"
          >
            %
          </span>
        ) : null}
        <BaseNumberField.Increment
          aria-label="Increase"
          className={STEP_BUTTON}
        >
          <Plus aria-hidden="true" className="size-4" />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  )
}
