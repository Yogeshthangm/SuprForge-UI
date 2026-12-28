import type { ReactNode } from "react"

import { cn } from "../lib/cn"
import { EmptyState } from "./empty-state"

export interface ActivityItem {
  id: string
  actor?: ReactNode
  avatar?: ReactNode
  action: ReactNode
  target?: ReactNode
  /** ISO 8601 time. */
  time: string
  /** Overrides the relative text. */
  timeLabel?: string
}

export interface ActivityFeedProps {
  items: ActivityItem[]
  emptyText?: string
  "aria-label": string
  /** The moment relative times count from. Default: now. */
  now?: Date
  className?: string
}

const RTF = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" })
const ABS = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
})

/** "5 minutes ago", "yesterday", "in 2 hours". */
export function relativeTime(iso: string, now: Date): string {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return iso
  const sec = Math.round((t - now.getTime()) / 1000)
  const abs = Math.abs(sec)
  if (abs < 45) return RTF.format(0, "second")
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "minute"],
    [3600, "hour"],
    [86400, "day"],
    [604800, "week"],
    [2629800, "month"],
    [31557600, "year"],
  ]
  let unit: Intl.RelativeTimeFormatUnit = "minute"
  let size = 60
  for (const [s, u] of steps) {
    if (abs >= s) {
      unit = u
      size = s
    }
  }
  // Rounding can reach the next unit's size (3570 s is 60 minutes): move up so it reads "1 hour", not "60 minutes".
  const at = steps.findIndex(([s]) => s === size)
  const next = steps[at + 1]
  if (next && Math.round(abs / size) * size >= next[0]) {
    unit = next[1]
    size = next[0]
  }
  return RTF.format(Math.round(sec / size), unit)
}

/** A timeline of who did what and when: an ordered list on a rail, newest first as given. */
export function ActivityFeed({
  items,
  emptyText = "No activity yet",
  "aria-label": ariaLabel,
  now,
  className,
}: ActivityFeedProps) {
  if (items.length === 0)
    return <EmptyState title={emptyText} headingLevel={3} className={className} />
  const ref = now ?? new Date()
  return (
    <ol
      aria-label={ariaLabel}
      data-slot="activity-feed"
      className={cn("flex flex-col", className)}
    >
      {items.map((it, i) => (
        <li key={it.id} className="relative flex gap-3 pb-5 last:pb-0">
          {i < items.length - 1 ? (
            <span
              aria-hidden
              className="bg-border absolute start-4 top-8 -bottom-0 w-px -translate-x-1/2"
            />
          ) : null}
          <span className="bg-surface-2 text-fg-muted relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full">
            {it.avatar ?? (
              <span aria-hidden className="bg-accent size-2 rounded-full" />
            )}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5 pt-1 text-sm">
            <p className="text-fg">
              {it.actor ? <span className="font-medium">{it.actor} </span> : null}
              {it.action}
              {it.target ? <span className="font-medium"> {it.target}</span> : null}
            </p>
            <time
              dateTime={it.time}
              title={Number.isNaN(new Date(it.time).getTime()) ? undefined : ABS.format(new Date(it.time))}
              className="text-fg-muted text-xs"
            >
              {it.timeLabel ?? relativeTime(it.time, ref)}
            </time>
          </div>
        </li>
      ))}
    </ol>
  )
}
