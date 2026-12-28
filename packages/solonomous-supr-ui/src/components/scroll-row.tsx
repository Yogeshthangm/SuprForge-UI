"use client"

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useRef, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { IconButton } from "./button"

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring"

function Scrollbar({ orientation }: { orientation: "horizontal" | "vertical" }) {
  return (
    <BaseScrollArea.Scrollbar
      orientation={orientation}
      className={cn(
        "flex touch-none select-none p-0.5 opacity-0 transition-opacity duration-(--sf-duration-fast) data-[hovering]:opacity-100 data-[scrolling]:opacity-100",
        orientation === "horizontal" ? "h-2.5 w-full flex-col" : "h-full w-2.5"
      )}
    >
      <BaseScrollArea.Thumb className="bg-border-strong relative flex-1 rounded-pill" />
    </BaseScrollArea.Scrollbar>
  )
}

export interface ScrollAreaProps {
  children: ReactNode
  className?: string
  /** Class of the scrolling viewport (set its height or max height here). */
  viewportClassName?: string
  "aria-label"?: string
}

/** A scrollable region with a styled scrollbar (Base UI ScrollArea). The viewport is focusable so the keyboard can scroll it. */
export function ScrollArea({
  children,
  className,
  viewportClassName,
  "aria-label": ariaLabel,
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className={cn("relative min-w-0", className)}>
      <BaseScrollArea.Viewport
        tabIndex={0}
        {...(ariaLabel ? { role: "region", "aria-label": ariaLabel } : {})}
        className={cn("h-full rounded-control", FOCUS, viewportClassName)}
      >
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <Scrollbar orientation="vertical" />
      <Scrollbar orientation="horizontal" />
    </BaseScrollArea.Root>
  )
}

export interface ScrollRowProps {
  children: ReactNode
  /** Accessible name of the scrolling region (required). */
  "aria-label": string
  /** Previous and next buttons that scroll by one viewport. Default true. */
  controls?: boolean
  /** CSS scroll-snap: each direct child snaps to the start. Default false. */
  snap?: boolean
  className?: string
  /** Class of the row that holds the items (gap, item sizes). */
  rowClassName?: string
}

/** A horizontal row of cards with a styled scrollbar and optional previous/next buttons (Base UI ScrollArea). */
export function ScrollRow({
  children,
  "aria-label": ariaLabel,
  controls = true,
  snap = false,
  className,
  rowClassName,
}: ScrollRowProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const by = (dir: -1 | 1) => {
    const el = viewport.current
    if (!el) return
    const left = dir * el.clientWidth
    if (typeof el.scrollBy === "function")
      el.scrollBy({ left, behavior: "smooth" })
    else el.scrollLeft += left
  }
  return (
    <div
      data-slot="scroll-row"
      className={cn("relative flex min-w-0 items-center gap-2", className)}
    >
      {controls ? (
        <IconButton
          label="Scroll left"
          variant="outline"
          size="sm"
          className={cn("shrink-0", FOCUS)}
          onClick={() => by(-1)}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </IconButton>
      ) : null}
      <BaseScrollArea.Root className="relative min-w-0 flex-1">
        <BaseScrollArea.Viewport
          ref={viewport}
          tabIndex={0}
          role="region"
          aria-label={ariaLabel}
          data-snap={snap || undefined}
          className={cn(
            "rounded-control",
            FOCUS,
            snap && "snap-x snap-mandatory"
          )}
        >
          <BaseScrollArea.Content
            className={cn(
              "flex w-max gap-3 pb-3",
              snap && "[&>*]:snap-start",
              rowClassName
            )}
          >
            {children}
          </BaseScrollArea.Content>
        </BaseScrollArea.Viewport>
        <Scrollbar orientation="horizontal" />
      </BaseScrollArea.Root>
      {controls ? (
        <IconButton
          label="Scroll right"
          variant="outline"
          size="sm"
          className={cn("shrink-0", FOCUS)}
          onClick={() => by(1)}
        >
          <ChevronRight aria-hidden className="size-4" />
        </IconButton>
      ) : null}
    </div>
  )
}
