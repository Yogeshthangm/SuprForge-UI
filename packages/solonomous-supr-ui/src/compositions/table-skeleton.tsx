import type { JSX } from "react"

import { cardClass } from "../components/card"
import { Skeleton } from "../components/skeleton"
import { cn } from "../lib/cn"

/*
 * TableSkeleton: a card in the shape of a table, shown while a page loads. From SuprOS (shell/route-states,
 * RouteLoading).
 */

/** A page's table while it is on its way: a header line, column heads and `rows` rows. `label` names what is loading. */
export function TableSkeleton({
  label,
  rows = 10,
  className,
}: {
  label: string
  rows?: number
  className?: string
}): JSX.Element {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn(
        cardClass({ variant: "surface" }),
        "animate-pulse p-5",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Skeleton tone="strong" pulse={false} className="h-4 w-40" />
        <Skeleton tone="soft" pulse={false} className="h-3 w-16" />
        <div className="flex-1" />
        <Skeleton tone="soft" pulse={false} className="h-8 w-24 rounded-full" />
      </div>
      <div className="mt-4 flex gap-6 border-b border-border pb-3">
        {["w-12", "w-16", "w-14", "w-12", "w-16"].map((w, i) => (
          <Skeleton
            key={i}
            tone="soft"
            pulse={false}
            className={cn("h-2.5", w)}
          />
        ))}
      </div>
      {Array.from({ length: rows }, (_, k) => (
        <div
          key={k}
          className="border-border-subtle flex items-center gap-6 border-b py-3"
        >
          <Skeleton tone="strong" pulse={false} className="h-4 w-4" />
          <Skeleton tone="strong" pulse={false} className="h-3 w-28" />
          <Skeleton tone="soft" pulse={false} className="h-3 w-24" />
          <Skeleton
            tone="soft"
            pulse={false}
            className="hidden h-3 w-16 sm:block"
          />
          <Skeleton
            tone="strong"
            pulse={false}
            className="h-6 w-16 rounded-full"
          />
          <Skeleton
            tone="soft"
            pulse={false}
            className="hidden h-3 w-20 md:block"
          />
          <div className="flex-1" />
          <div className="flex gap-1">
            <Skeleton
              tone="soft"
              pulse={false}
              className="h-7 w-7 rounded-full"
            />
            <Skeleton
              tone="soft"
              pulse={false}
              className="h-7 w-7 rounded-full"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
