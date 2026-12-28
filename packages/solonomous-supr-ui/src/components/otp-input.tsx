"use client"

import { useId } from "react"
import { OTPField } from "@base-ui/react/otp-field"

import { cn } from "../lib/cn"
import { RULES } from "../lib/field-rules"

export interface OtpInputProps {
  /** Number of boxes. Default 6 (the `otp` rule's cap). */
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called once with the code when every box is filled. */
  onComplete?: (code: string) => void
  name?: string
  id?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean | "true" | "false"
}

const BOX =
  "border-control bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))] text-fg rounded-[var(--sf-radius-field,var(--sf-radius-control))] " +
  "h-field-md text-control-size w-10 border text-center outline-none " +
  "ease-sf transition-[border-color,box-shadow] duration-(--sf-duration-fast) " +
  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring " +
  "disabled:cursor-not-allowed disabled:opacity-50 " +
  "aria-invalid:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]"

/**
 * OtpInput: one box per digit over Base UI `OTPField`. Digits only through the `otp` field rule on typing, autofill and
 * paste (a pasted "12 34-56" fills all six boxes). Each box is named "Digit n of N".
 */
export function OtpInput({
  length = RULES.otp.cap,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  name,
  id: idProp,
  disabled,
  readOnly,
  required,
  className,
  "aria-label": ariaLabel = "One-time code",
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: OtpInputProps) {
  const auto = useId()
  const id = idProp ?? auto
  return (
    <>
      {/* Base UI ignores aria-label on the first box and names it from a label for the root id. */}
      <label htmlFor={id} className="sr-only">
        {`Digit 1 of ${length}`}
      </label>
      <OTPField.Root
        data-slot="otp-input"
        length={length}
        {...(value !== undefined ? { value } : {})}
        defaultValue={defaultValue}
        validationType="numeric"
        normalizeValue={(v) => RULES.otp.filter(v)}
        onValueChange={(v) => onValueChange?.(v)}
        onValueComplete={(v) => onComplete?.(v)}
        name={name}
        id={id}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className={cn("flex gap-2", className)}
      >
        {Array.from({ length }, (_, i) => (
          <OTPField.Input
            key={i}
            {...(i > 0 ? { "aria-label": `Digit ${i + 1} of ${length}` } : {})}
            {...(ariaInvalid ? { "aria-invalid": ariaInvalid } : {})}
            className={BOX}
          />
        ))}
      </OTPField.Root>
    </>
  )
}
