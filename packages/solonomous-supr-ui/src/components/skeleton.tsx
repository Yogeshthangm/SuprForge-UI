import type { HTMLAttributes } from "react"

import { cn } from "../lib/cn"

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** `strong` = surface-3 (the default), `soft` = the subtle page fill. */
  tone?: "strong" | "soft"
  /** Pulse this block. Defaults to on; set `false` to draw a static block inside a container that pulses as a whole. */
  pulse?: boolean
}

/** Pulsing block in the shape of the content it stands in for, until that content arrives; hidden from assistive technology. */
export function Skeleton({
  tone = "strong",
  pulse = true,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "rounded-control",
        tone === "soft" ? "bg-bg-subtle" : "bg-surface-3",
        pulse && "animate-pulse",
        className
      )}
      {...props}
    />
  )
}

export interface SkeletonListProps {
  /** Number of rows. Default 3. */
  count?: number
  /** Visually hidden text announced as the status. Default "Loading". */
  label?: string
  /** Replaces the default row size `h-12 w-full` (give both height and width). */
  rowClassName?: string
  className?: string
}

/** A list of skeleton lines in a `role="status"` container with a visually hidden label, for a list that is loading. */
export function SkeletonList({
  count = 3,
  label = "Loading",
  rowClassName,
  className,
}: SkeletonListProps) {
  const rows = Math.max(0, Math.floor(count))
  return (
    <div
      role="status"
      data-slot="skeleton-list"
      className={cn("flex flex-col gap-3", className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={cn(rowClassName ?? "h-12 w-full")} />
      ))}
    </div>
  )
}
