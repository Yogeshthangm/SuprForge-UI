"use client"

import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset"
import { useId, type ReactNode } from "react"

import { cn } from "../lib/cn"

export interface FieldsetProps {
  legend: ReactNode
  description?: ReactNode
  disabled?: boolean
  children: ReactNode
  className?: string
}

/** Groups related fields under a legend (the group's accessible name), with an optional description line. */
export function Fieldset({
  legend,
  description,
  disabled,
  children,
  className,
}: FieldsetProps) {
  const descId = useId()
  return (
    <BaseFieldset.Root
      disabled={disabled}
      aria-describedby={description ? descId : undefined}
      data-slot="fieldset"
      className={cn("flex w-full flex-col gap-3", className)}
    >
      <BaseFieldset.Legend className="text-fg font-control text-sm leading-[var(--sf-field-label-leading,calc(1.25/0.875))]">
        {legend}
      </BaseFieldset.Legend>
      {description ? (
        <p id={descId} className="text-fg-muted text-xs">{description}</p>
      ) : null}
      {children}
    </BaseFieldset.Root>
  )
}
