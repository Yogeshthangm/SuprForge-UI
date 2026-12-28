"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { cn } from "../lib/cn"
import { IconButton } from "./button"

export interface CopyButtonProps {
  /** What is put on the clipboard. */
  value: string
  /** The accessible name: what is copied, for example "Copy the public key". */
  label: string
  className?: string
}

/** How long the outcome stays, in milliseconds. */
const SHOWN_FOR = 2000

/**
 * CopyButton: an icon button that copies a value and says so beside itself for two seconds. Where the browser gives no
 * clipboard (a plain http page, a refused permission) it says that instead, so the person selects the text.
 */
export function CopyButton({ value, label, className }: CopyButtonProps) {
  const [outcome, setOutcome] = useState<"copied" | "blocked" | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    let next: "copied" | "blocked" = "copied"
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      next = "blocked"
    }
    clearTimeout(timer.current)
    setOutcome(next)
    timer.current = setTimeout(() => setOutcome(null), SHOWN_FOR)
  }

  return (
    <span
      data-slot="copy-button"
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      <IconButton
        type="button"
        label={label}
        variant="ghost"
        size="sm"
        onClick={() => void copy()}
      >
        {outcome === "copied" ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
      </IconButton>
      <span role="status" className="text-fg-muted text-xs">
        {outcome === "copied"
          ? "Copied"
          : outcome === "blocked"
            ? "Copy is not available here."
            : null}
      </span>
    </span>
  )
}
