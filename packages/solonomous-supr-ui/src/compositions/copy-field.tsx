"use client"

import { useId, type JSX } from "react"

import { CopyButton } from "../components/copy-button"
import { Input } from "../components/input"
import { cn } from "../lib/cn"

export interface CopyFieldProps {
  /** The visible name of the box, such as "Server address". */
  label: string
  value: string
  hint?: string
  className?: string
}

/**
 * CopyField: a text to pass on, in a box that cannot be typed in, with a copy button beside it. From SuprOS
 * (agent-access/agent-parts, CopyBox). For the button alone use CopyButton.
 */
export function CopyField({
  label,
  value,
  hint,
  className,
}: CopyFieldProps): JSX.Element {
  const hintId = useId()
  // The hint stands under the row, not inside the Input, so that the button lines up with the box and not with the hint.
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-end gap-2">
        <Input
          label={label}
          value={value}
          readOnly
          spellCheck={false}
          fieldClassName="min-w-0 flex-1"
          className="font-mono text-xs"
          {...(hint ? { "aria-describedby": hintId } : {})}
          onFocus={(event) => event.currentTarget.select()}
        />
        <CopyButton value={value} label={`Copy: ${label}`} />
      </div>
      {hint ? (
        <p id={hintId} className="text-fg-muted text-xs">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
