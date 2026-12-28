"use client"

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox"
import { Check, Minus } from "lucide-react"
import { useId, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { RequiredMark } from "./input"

export interface CheckboxProps {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  /**
   * A line of help under the label, or why the box is disabled. It describes the box (`aria-describedby`) and stays out
   * of its name; a click on it does not toggle. Shown only with a `label`.
   */
  description?: ReactNode
  disabled?: boolean
  /** Required: sets aria-required and the native required on the hidden input; a visible mark follows the label. */
  required?: boolean
  name?: string
  id?: string
  className?: string
  "aria-label"?: string
}

export function Checkbox({
  checked,
  defaultChecked,
  indeterminate,
  onCheckedChange,
  label,
  description,
  disabled,
  required,
  name,
  id,
  className,
  "aria-label": ariaLabel,
}: CheckboxProps) {
  const descriptionId = useId()
  const described = Boolean(label && description)
  const box = (
    <BaseCheckbox.Root
      data-slot="checkbox"
      id={id}
      name={name}
      checked={checked}
      defaultChecked={defaultChecked}
      indeterminate={indeterminate}
      disabled={disabled}
      required={required}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={described ? descriptionId : undefined}
      onCheckedChange={(next) => onCheckedChange?.(next)}
      className={cn(
        "border-control bg-surface inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border",
        "ease-sf transition-colors duration-(--sf-duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "data-[checked]:text-on-fill data-[checked]:border-accent data-[checked]:bg-fill",
        "data-[indeterminate]:text-on-fill data-[indeterminate]:border-accent data-[indeterminate]:bg-fill",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        !label && className
      )}
    >
      <BaseCheckbox.Indicator className="flex items-center justify-center">
        {indeterminate ? (
          <Minus className="size-3" strokeWidth={3} />
        ) : (
          <Check className="size-3" strokeWidth={3} />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  )
  if (!label) return box
  // Label text as ui-v4 `.ui-v4-checkbox` (WP02): text-control-size (Atlas 16 px, glass text-sm) and the optional
  // --sf-field-leading (Atlas 1.5; unset = text-sm's 1.25/0.875 line height, as before).
  const row = (
    <label
      className={cn(
        "text-fg text-control-size inline-flex cursor-pointer items-center gap-2 leading-[var(--sf-field-leading,calc(1.25/0.875))]",
        disabled && "cursor-not-allowed opacity-60",
        !described && className
      )}
    >
      {box}
      <span>
        {label}
        {required ? <RequiredMark /> : null}
      </span>
    </label>
  )
  if (!described) return row
  // The line starts under the label text (the 16 px box and its 8 px gap). It is not inside the label, which would make
  // it part of the box's name, and a disabled box does not dim it: it may say why the box is disabled.
  return (
    <div className={cn("flex flex-col items-start gap-0.5", className)}>
      {row}
      <span id={descriptionId} className="text-fg-muted ps-6 text-xs">
        {description}
      </span>
    </div>
  )
}
