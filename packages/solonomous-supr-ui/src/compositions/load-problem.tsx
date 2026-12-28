"use client"

import type { ReactNode } from "react"

import { EmptyState } from "./empty-state"
import { ErrorState } from "./error-state"

/**
 * LoadProblem: what a screen shows when its record could not be read. "Not found" (another workspace's id, an old
 * link) gets its own message and a way back; anything else is an error with Retry.
 *
 * Wrapper over the pack `EmptyState` and `ErrorState`, with the old HRMS props (`kind`, `message`, `onRetry`) and the
 * same default copy ("Retry"). Every other string comes from props.
 */
export type LoadProblemProps =
  | {
      kind: "not-found"
      title: string
      description: ReactNode
      action: ReactNode
      className?: string
    }
  | {
      kind: "error"
      message: string
      onRetry: () => void
      /** Default "Retry". */
      retryLabel?: string
      className?: string
    }

export function LoadProblem(props: LoadProblemProps) {
  if (props.kind === "not-found") {
    return (
      <EmptyState
        title={props.title}
        description={props.description}
        action={props.action}
        {...(props.className ? { className: props.className } : {})}
      />
    )
  }
  return (
    <ErrorState
      title={props.message}
      onRetry={props.onRetry}
      retryLabel={props.retryLabel ?? "Retry"}
      {...(props.className ? { className: props.className } : {})}
    />
  )
}
