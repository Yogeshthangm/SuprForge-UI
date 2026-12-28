"use client"

import { Switch as BaseSwitch } from "@base-ui/react/switch"

import { cn } from "../lib/cn"

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: string
  disabled?: boolean
  name?: string
  className?: string
  "aria-label"?: string
}

/** On/off control on Base UI Switch: a thumb in a track that is checked or not, with an optional label beside it. */
export function Switch({
  checked,
  defaultChecked,
  onCheckedChange,
  label,
  disabled,
  name,
  className,
  "aria-label": ariaLabel,
}: SwitchProps) {
  const control = (
    <BaseSwitch.Root
      data-slot="switch"
      name={name}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      aria-label={label ? undefined : ariaLabel}
      onCheckedChange={(next) => onCheckedChange?.(next)}
      className={cn(
        "rounded-pill bg-track relative inline-flex h-5 w-9 shrink-0 items-center border border-transparent p-0.5",
        "ease-sf transition-colors duration-(--sf-duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "data-[checked]:border-accent-text data-[checked]:bg-fill data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        !label && className
      )}
    >
      <BaseSwitch.Thumb className="rounded-pill bg-surface shadow-1 ease-sf data-[checked]:bg-on-fill block size-4 transition-transform duration-(--sf-duration-fast) data-[checked]:translate-x-4" />
    </BaseSwitch.Root>
  )
  if (!label) return control
  // Label text as Checkbox (WP02; ui-v4 has no Switch): text-control-size and the optional --sf-field-leading.
  return (
    <label
      className={cn(
        "text-fg text-control-size inline-flex cursor-pointer items-center gap-2 leading-[var(--sf-field-leading,calc(1.25/0.875))]",
        disabled && "cursor-not-allowed opacity-60",
        className
      )}
    >
      {control}
      {label}
    </label>
  )
}
