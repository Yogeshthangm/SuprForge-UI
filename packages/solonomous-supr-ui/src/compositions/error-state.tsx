"use client"

import { CircleAlert } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "../components/button"
import { cn } from "../lib/cn"

export interface ErrorStateProps {
  /** What went wrong, in the user's words (default "Something went wrong"). */
  title?: string
  /** A safe, user-facing explanation. Never put a stack trace or a raw server message here. */
  description?: ReactNode
  /** Shows a retry button that calls this. */
  onRetry?: () => void
  retryLabel?: string
  /** A reference the user can quote to support (an error digest or request id). Shown as plain text. */
  reference?: string
  /** Extra actions (go back, contact support). */
  actions?: ReactNode
  /** `alert` (default) announces the error at once; use `status` for an error that was already visible on screen. */
  announce?: "alert" | "status"
  className?: string
}

/**
 * A failed load or action. Announced to assistive technology when it appears (`role="alert"`), explains in plain words
 * and offers a retry. It shows only what the caller passes: pass a safe message, never the raw error.
 */
export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  retryLabel = "Try again",
  reference,
  actions,
  announce = "alert",
  className,
}: ErrorStateProps) {
  return (
    <div
      data-slot="error-state"
      role={announce}
      className={cn(
        "rounded-surface bg-danger-soft text-fg border-danger flex flex-col items-start gap-3 border px-5 py-5",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <CircleAlert
          aria-hidden
          className="text-danger-text mt-0.5 size-5 shrink-0"
        />
        <div className="flex flex-col gap-1">
          <p className="text-base font-semibold">{title}</p>
          {description ? (
            <p className="text-fg max-w-prose text-sm">{description}</p>
          ) : null}
          {reference ? (
            <p className="text-fg text-xs">
              Reference: <span className="font-mono">{reference}</span>
            </p>
          ) : null}
        </div>
      </div>
      {onRetry || actions ? (
        <div className="flex flex-wrap items-center gap-2">
          {onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
          {actions}
        </div>
      ) : null}
    </div>
  )
}
