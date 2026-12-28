"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "../lib/cn"

export interface CountdownProps {
  /** Target instant, an ISO 8601 date-time (with an offset or `Z`). */
  to: string
  /** Clock in milliseconds since the epoch; a test seam. Default `Date.now`. */
  now?: () => number
  /** `short` "2d 03h 15m 08s"; `long` "2 days 3 hours 15 minutes 8 seconds". Default `short`. */
  format?: "short" | "long"
  /** Called once when the time is up. */
  onComplete?: () => void
  /** Shown when the time is up. Default "Started". */
  completedLabel?: string
  className?: string
}

const MIN = 60_000

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

function visibleText(ms: number, format: "short" | "long") {
  const p = parts(ms)
  if (format === "long") {
    const out: string[] = []
    if (p.days) out.push(plural(p.days, "day"))
    if (p.days || p.hours) out.push(plural(p.hours, "hour"))
    out.push(plural(p.minutes, "minute"), plural(p.seconds, "second"))
    return out.join(" ")
  }
  const two = (n: number) => String(n).padStart(2, "0")
  const out: string[] = []
  if (p.days) out.push(`${p.days}d`)
  if (p.days || p.hours) out.push(`${two(p.hours)}h`)
  out.push(`${two(p.minutes)}m`, `${two(p.seconds)}s`)
  return out.join(" ")
}

function minuteText(ms: number) {
  const p = parts(ms)
  const out: string[] = []
  if (p.days) out.push(plural(p.days, "day"))
  if (p.days || p.hours) out.push(plural(p.hours, "hour"))
  out.push(plural(p.minutes, "minute"))
  return `${out.join(" ")} left`
}

/**
 * Time left until `to`. It ticks every second only while the page is visible. The `timer` role is not live by itself;
 * a separate polite line changes once a minute, so a screen reader does not announce every second. The first render
 * (server and hydration) does not read the clock: the time appears after mount. An unparseable `to` renders an empty
 * timer, never calls `onComplete` and warns in development.
 */
export function Countdown({
  to,
  now = Date.now,
  format = "short",
  onComplete,
  completedLabel = "Started",
  className,
}: CountdownProps) {
  const target = Date.parse(to)
  const invalid = Number.isNaN(target)
  const [remaining, setRemaining] = useState<number | null>(null)
  const nowRef = useRef(now)
  const onCompleteRef = useRef(onComplete)
  // The last target whose completion was reported; a ref, so it survives a StrictMode double effect.
  const firedFor = useRef<number | null>(null)

  useEffect(() => {
    nowRef.current = now
    onCompleteRef.current = onComplete
  })

  useEffect(() => {
    if (invalid) {
      if (process.env.NODE_ENV !== "production")
        console.warn(`Countdown: "${to}" is not a valid date-time.`)
      return
    }
    let id: ReturnType<typeof setInterval> | undefined
    let finished = false
    const stop = () => {
      if (id !== undefined) clearInterval(id)
      id = undefined
    }
    const tick = () => {
      const ms = target - nowRef.current()
      if (ms <= 0) {
        finished = true
        stop()
        setRemaining(0)
        if (firedFor.current !== target) {
          firedFor.current = target
          onCompleteRef.current?.()
        }
        return
      }
      setRemaining(ms)
    }
    const start = () => {
      if (id !== undefined || finished) return
      tick()
      if (!finished) id = setInterval(tick, 1000)
    }
    const sync = () =>
      document.visibilityState === "hidden" ? stop() : start()
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => {
      document.removeEventListener("visibilitychange", sync)
      stop()
    }
  }, [target, invalid, to])

  if (invalid)
    return (
      <span
        role="timer"
        data-slot="countdown"
        data-invalid
        className={cn("text-fg tabular-nums", className)}
      />
    )
  const done = remaining !== null && remaining <= 0
  return (
    <span
      role="timer"
      data-slot="countdown"
      data-done={done || undefined}
      className={cn("text-fg tabular-nums", className)}
    >
      <span aria-hidden="true">
        {remaining === null
          ? "--"
          : done
            ? completedLabel
            : visibleText(remaining, format)}
      </span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {remaining === null
          ? ""
          : done
            ? completedLabel
            : minuteText(Math.floor(remaining / MIN) * MIN)}
      </span>
    </span>
  )
}
