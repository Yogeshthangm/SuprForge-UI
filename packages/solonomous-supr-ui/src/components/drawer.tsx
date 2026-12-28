"use client"

import { Drawer as BaseDrawer } from "@base-ui/react/drawer"
import { X } from "lucide-react"
import { useRef, type ReactElement, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { IconButton } from "./button"
import {
  backdropClass,
  containModalTab,
  useKeepOpenOnInnerLayerOutsidePress,
} from "./overlay-shared"

export interface DrawerProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Edge the drawer docks to; it is swiped toward that edge to dismiss. Default `left`. */
  side?: "left" | "right" | "bottom"
  title: ReactNode
  description?: ReactNode
  /**
   * Element that opens the drawer, drawn by Base UI through its `render` prop: it must pass on the props and the ref it
   * receives (an intrinsic element and the kit `Button`, `IconButton` and `TokenIconButton` do); one that drops them
   * never opens the drawer. Omit for a controlled drawer.
   */
  trigger?: ReactElement
  children?: ReactNode
  /** Panel class, added after the side class. */
  className?: string
}

const SIDE_DIRECTION = { left: "left", right: "right", bottom: "down" } as const

const sideClass: Record<NonNullable<DrawerProps["side"]>, string> = {
  left: "inset-y-0 left-0 h-dvh w-[min(20rem,90vw)] border-r motion-safe:data-[starting-style]:-translate-x-full motion-safe:data-[ending-style]:-translate-x-full",
  right:
    "inset-y-0 right-0 h-dvh w-[min(20rem,90vw)] border-l motion-safe:data-[starting-style]:translate-x-full motion-safe:data-[ending-style]:translate-x-full",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-overlay border-t motion-safe:data-[starting-style]:translate-y-full motion-safe:data-[ending-style]:translate-y-full",
}

/**
 * Edge panel with swipe-to-dismiss on Base UI Drawer: a modal dialog (focus trap, Escape, focus return). Its popup sets
 * `aria-modal="true"` as the kit Dialog, AlertDialog and Sheet do (1.0.1, M-39/4-3). An outside press closes only the
 * topmost open layer: one that only closes a kit list or a Popover open inside it leaves the drawer open (1.0.1, rows
 * M-49/FP2b and M-49/FP2c).
 */
export function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  side = "left",
  title,
  description,
  trigger,
  children,
  className,
}: DrawerProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const { attachPopup, keepOpen } =
    useKeepOpenOnInnerLayerOutsidePress(popupRef)
  return (
    <BaseDrawer.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      onOpenChange={(next, details) => {
        if (keepOpen(next, details)) return
        onOpenChange?.(next)
      }}
      swipeDirection={SIDE_DIRECTION[side]}
    >
      {trigger ? <BaseDrawer.Trigger render={trigger} /> : null}
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={backdropClass} />
        <BaseDrawer.Viewport className="z-dialog fixed inset-0">
          <BaseDrawer.Popup
            aria-modal="true"
            ref={attachPopup}
            onKeyDown={(event) => containModalTab(event, popupRef.current)}
            data-slot="drawer"
            data-side={side}
            className={cn(
              "bg-surface text-fg shadow-overlay fixed flex flex-col overflow-y-auto border-border outline-none",
              "transition-transform duration-(--sf-duration-slow) ease-(--sf-ease)",
              sideClass[side],
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border p-4">
              <div className="min-w-0 space-y-1">
                <BaseDrawer.Title className="font-display text-fg text-base font-semibold">
                  {title}
                </BaseDrawer.Title>
                {description ? (
                  <BaseDrawer.Description className="text-fg-muted text-sm">
                    {description}
                  </BaseDrawer.Description>
                ) : null}
              </div>
              <BaseDrawer.Close
                render={
                  <IconButton
                    label="Close"
                    size="sm"
                    className="text-fg-muted hover:text-fg"
                  >
                    <X aria-hidden />
                  </IconButton>
                }
              />
            </div>
            <BaseDrawer.Content className="flex-1 p-4">
              {children}
            </BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}
