"use client"

import { useState } from "react"

import { cn } from "../lib/cn"
import { applyRule, type RuleKey } from "../lib/field-rules"
import { RuleInput } from "../compositions/rule-input"
import type { ControlSize, InputProps } from "./input"

type BaseProps = Omit<
  InputProps,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "maxLength"
  | "inputMode"
  | "variant"
  | "controlSize"
  | "label"
  | "hint"
  | "error"
  | "fieldClassName"
  | "prefilled"
>

export interface PhoneInputProps extends BaseProps {
  /** Fixed, non-editable country-code adornment. Default "+91" (the national number then follows the `mobileIN` rule). */
  countryCode?: string
  /** The national number (10 digits for +91). */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  controlSize?: ControlSize
}

const GEOMETRY: Record<ControlSize | "default", string> = {
  default: "h-field-md px-3 text-control-size",
  xs: "h-7 px-2 text-[13px]",
  sm: "h-9 px-2 text-[13px]",
  md: "h-10 px-3 text-[14px]",
  lg: "h-11 px-3 text-[14px]",
}

/**
 * PhoneInput: the kit input with a fixed country-code prefix. The value is the national number only. The typing filter
 * and cap are the `mobileIN` rule for +91 (a pasted "+91 98765 43210" or "098765 43210" becomes "9876543210") and the
 * `phoneNational` rule (digits, cap 15) for any other code. `type="text"`, `inputMode="tel"`, `autoComplete="tel-national"`.
 * Inside `FormField` spread its `id`, `aria-describedby`, `aria-invalid` and `aria-required` on it.
 */
export function PhoneInput({
  countryCode = "+91",
  value,
  defaultValue = "",
  onValueChange,
  controlSize,
  className,
  disabled,
  ...props
}: PhoneInputProps) {
  const rule: RuleKey = countryCode === "+91" ? "mobileIN" : "phoneNational"
  const [inner, setInner] = useState(() => applyRule(rule, defaultValue))
  const current = applyRule(rule, value === undefined ? inner : value)
  return (
    <div
      data-slot="phone-input"
      {...(disabled ? { "data-disabled": "" } : {})}
      className={cn(
        "border-control text-fg flex w-full items-center gap-2 border bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))]",
        "rounded-[var(--sf-radius-field,var(--sf-radius-control))] shadow-[var(--sf-field-shadow,0_0_#0000)]",
        "ease-sf transition-[border-color,box-shadow] duration-(--sf-duration-fast)",
        "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring",
        "has-[[aria-invalid=true]]:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        GEOMETRY[controlSize ?? "default"]
      )}
    >
      <span data-slot="phone-input-prefix" className="text-fg-muted shrink-0">
        {countryCode}
      </span>
      <RuleInput
        {...props}
        look="bare"
        rule={rule}
        autoComplete="tel-national"
        disabled={disabled}
        value={current}
        onValueChange={(next) => {
          setInner(next)
          onValueChange?.(next)
        }}
        className={className}
      />
    </div>
  )
}
