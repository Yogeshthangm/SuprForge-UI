import type { JSX } from "react"

import { Progress } from "../components/progress"
import { cn } from "../lib/cn"

/*
 * AllocationSummary: parts that must add up to a total (a payment schedule, budget lines, weights). The numbers are the
 * caller's unit and are never rounded here. From SuprOS (erp-shared/allocation-summary).
 */

export type AllocationState = "balanced" | "under" | "over"

/** How parts compare with the total they must add up to. A part that is not a finite number counts as 0. */
export function allocationOf(
  total: number,
  parts: readonly number[]
): { allocated: number; remaining: number; state: AllocationState } {
  const allocated = parts.reduce(
    (sum, part) => sum + (Number.isFinite(part) ? part : 0),
    0
  )
  const remaining = total - allocated
  const state: AllocationState =
    remaining === 0 ? "balanced" : remaining > 0 ? "under" : "over"
  return { allocated, remaining, state }
}

const BOX: Record<AllocationState, string> = {
  balanced: "bg-success-soft",
  under: "bg-surface-2",
  over: "bg-danger-soft",
}
const WORDS: Record<AllocationState, string> = {
  balanced: "text-success-text",
  under: "text-fg",
  over: "text-danger-text",
}

/** The live remainder under a list of lines, in a polite status region: "Adds up to the total",
 *  "<format(remaining)> left to allocate" or "<format(-remaining)> over the total". */
export function AllocationSummary(props: {
  total: number
  parts: readonly number[]
  format: (n: number) => string
  label?: string
}): JSX.Element {
  const { total, parts, format, label = "Allocated" } = props
  const { allocated, remaining, state } = allocationOf(total, parts)
  const words =
    state === "balanced"
      ? "Adds up to the total"
      : state === "under"
        ? `${format(remaining)} left to allocate`
        : `${format(-remaining)} over the total`
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-surface flex flex-col gap-2 px-4 py-3 text-sm",
        BOX[state]
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-fg">
          {label}{" "}
          <span className="font-semibold tabular-nums">
            {format(allocated)}
          </span>{" "}
          of <span className="tabular-nums">{format(total)}</span>
        </span>
        <span className={cn("font-semibold", WORDS[state])}>{words}</span>
      </div>
      {/* The bar repeats the words above for the eye, so it is hidden from assistive technology. */}
      <div aria-hidden="true">
        <Progress
          value={total > 0 ? Math.max(0, Math.min(allocated, total)) : 0}
          max={total > 0 ? total : 1}
        />
      </div>
    </div>
  )
}
