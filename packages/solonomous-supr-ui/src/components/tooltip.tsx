"use client"

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip"
import {
  cloneElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { popupSurface } from "./overlay-shared"

/** Shares the open delay across tooltips so moving between triggers shows the next one at once. */
export function TooltipProvider({
  children,
  delay = 400,
}: {
  children: ReactNode
  delay?: number
}) {
  return <BaseTooltip.Provider delay={delay}>{children}</BaseTooltip.Provider>
}

export interface TooltipProps {
  content: ReactNode
  /** The trigger element (must forward its ref, e.g. a button). */
  children: ReactElement
  side?: "top" | "bottom" | "left" | "right"
  /** Gap between the trigger and the popup in px (default 6). */
  sideOffset?: number
}

/** Hover/focus label on Base UI Tooltip. Supplementary only: the trigger keeps its own accessible name. */
export function Tooltip({
  content,
  children,
  side = "top",
  sideOffset = 6,
}: TooltipProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  // The trigger is described by the tooltip while it is shown (WCAG 1.3.1 / 4.1.2 pattern for tooltips).
  const described = [
    (children.props as { "aria-describedby"?: string })["aria-describedby"],
    open ? id : undefined,
  ]
    .filter(Boolean)
    .join(" ")
  return (
    <BaseTooltip.Root onOpenChange={(next) => setOpen(next)}>
      <BaseTooltip.Trigger
        render={cloneElement(
          children as ReactElement<Record<string, unknown>>,
          described ? { "aria-describedby": described } : {}
        )}
      />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          className="z-popover"
          side={side}
          sideOffset={sideOffset}
        >
          <BaseTooltip.Popup
            id={id}
            role="tooltip"
            className={cn(
              popupSurface(undefined, "inverse"),
              "max-w-64 px-2 py-1 text-xs font-medium"
            )}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}
