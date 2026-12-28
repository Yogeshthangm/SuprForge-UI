"use client"

// PromptDock (SuprWorks R-S3): the region that floats a prompt composer over the page content. No band, wall or border:
// a masked frosted fade (`dock-glass`) sits behind it, the wrapper lets pointer events through and only its children
// (the surface, the buttons) take them. It publishes its measured height as `--sf-dock-h` on <html> so the toast stack
// stays above it (removed on unmount), and reports height + 24 px through `onHeightChange` (the content's bottom padding).
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react"

import { cn } from "../lib/cn"

/** Every mounted dock's height: the page variables follow the tallest, and go only when the last dock unmounts. */
const heights = new Map<object, number>()
function publish() {
  const root = document.documentElement
  if (heights.size === 0) {
    root.style.removeProperty("--sf-dock-h")
    root.style.removeProperty("--sf-toast-bottom")
    return
  }
  const h = Math.max(...heights.values())
  root.style.setProperty("--sf-dock-h", `${h}px`)
  root.style.setProperty("--sf-toast-bottom", `calc(${h}px + 24px)`)
}

export interface PromptDockProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  children?: ReactNode
  /** Receives the dock's height plus 24 px whenever it changes. */
  onHeightChange?: (px: number) => void
}

export function PromptDock({
  children,
  onHeightChange,
  className,
  ...props
}: PromptDockProps) {
  const ref = useRef<HTMLDivElement>(null)
  const report = useRef(onHeightChange)
  useEffect(() => {
    report.current = onHeightChange
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const key = {}
    const measure = () => {
      const h = Math.ceil(el.getBoundingClientRect().height)
      heights.set(key, h)
      publish()
      report.current?.(h + 24)
    }
    measure()
    const ro =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure)
    ro?.observe(el)
    return () => {
      ro?.disconnect()
      heights.delete(key)
      publish()
    }
  }, [])

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Prompt"
      {...props}
      className={cn(
        "pointer-events-none relative z-20 flex flex-col items-center pt-3 pb-3 print:hidden",
        "[&_[data-slot=prompt-surface]]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto",
        className
      )}
    >
      <div
        aria-hidden="true"
        data-slot="dock-glass"
        className="bg-dock-fill absolute inset-0 -z-10 mask-t-from-50% [backdrop-filter:var(--sf-mat-backdrop-chrome,none)]"
      />
      {children}
    </div>
  )
}
