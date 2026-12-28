"use client"

import { Popover as BasePopover } from "@base-ui/react/popover"
import {
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import type { Material } from "../lib/material"
import { popupSurface } from "./overlay-shared"

export interface PopoverProps {
  /**
   * The element that opens the popover, drawn by Base UI through its `render` prop: it must pass on the props and the
   * ref it receives (an intrinsic element and the kit `Button`, `IconButton` and `TokenIconButton` do); one that drops
   * them never opens the popover.
   */
  trigger: ReactElement
  children: ReactNode
  material?: Material
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The accessible name of the dialog. Default: the `aria-label` of the trigger, else its text when that is a string. */
  label?: string
  /** `none` drops the panel's 16 px padding (the caller pads its own content). Default `default`. */
  padding?: "default" | "none"
  /** Panel width, a CSS length (set as `--sf-popover-w`). Default 18 rem (`w-72`). */
  width?: string
  className?: string
}

function triggerName(trigger: ReactElement): string | undefined {
  if (!isValidElement<{ "aria-label"?: unknown; children?: unknown }>(trigger))
    return undefined
  const { "aria-label": aria, children } = trigger.props
  if (typeof aria === "string" && aria) return aria
  return typeof children === "string" && children ? children : undefined
}

/** Non-modal anchored panel on Base UI Popover (Escape and outside click close it, focus returns to the trigger). */
export function Popover({
  trigger,
  children,
  material,
  side = "bottom",
  align = "center",
  open,
  onOpenChange,
  label,
  padding = "default",
  width,
  className,
}: PopoverProps) {
  const name = label ?? triggerName(trigger)
  return (
    <BasePopover.Root
      {...(open !== undefined ? { open } : {})}
      {...(onOpenChange
        ? { onOpenChange: (next: boolean) => onOpenChange(next) }
        : {})}
    >
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner
          className="z-popover outline-none"
          side={side}
          align={align}
          sideOffset={8}
        >
          <BasePopover.Popup
            {...(name ? { "aria-label": name } : {})}
            {...(width
              ? { style: { "--sf-popover-w": width } as CSSProperties }
              : {})}
            className={cn(
              popupSurface(material),
              width ? "w-[var(--sf-popover-w)]" : "w-72",
              padding === "none" ? undefined : "p-4",
              className
            )}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}
