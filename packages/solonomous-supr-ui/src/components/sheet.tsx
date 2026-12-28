"use client"

import { Dialog as BaseDialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import {
  useRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import { materialClass, type Material } from "../lib/material"
import { IconButton } from "./button"
import {
  backdropClass,
  containModalTab,
  focusFirstIn,
  useKeepOpenOnInnerLayerOutsidePress,
} from "./overlay-shared"

export interface SheetProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Element that opens the sheet, drawn by Base UI through its `render` prop: it must pass on the props and the ref it
   * receives (an intrinsic element and the kit `Button`, `IconButton` and `TokenIconButton` do); one that drops them
   * never opens the sheet. Omit for a controlled sheet.
   */
  trigger?: ReactElement
  side?: "left" | "right" | "bottom"
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  material?: Material
  /** As Dialog: default the first focusable element of the body, else the sheet itself (not the Close button). */
  initialFocus?: RefObject<HTMLElement | null> | boolean
  className?: string
  /** Width classes of a left or right panel, replacing the default `w-[min(24rem,90vw)]` (for example `w-[452px] max-w-[92vw]`). */
  width?: string
  /** Panel class (other and the like), added to the panel after the side class. */
  panelClassName?: string
  /**
   * No visible header row and no visible Close button; the title is still rendered, sr-only, so the dialog keeps its
   * accessible name. Escape and the backdrop still close it. The body loses its padding. Default false.
   */
  hideHeader?: boolean
}

const DEFAULT_WIDTH = "w-[min(24rem,90vw)]"

const sideClass: Record<NonNullable<SheetProps["side"]>, string> = {
  left: "inset-y-0 left-0 h-dvh border-r data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
  right:
    "inset-y-0 right-0 h-dvh border-l data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-overlay border-t data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full",
}

/**
 * Side panel: a Base UI Dialog docked to an edge (same synchronous focus trap, Escape and focus return as Dialog). An
 * outside click closes only the topmost open layer: one that only closes a kit list or a Popover open inside it leaves
 * the sheet open (1.0.1, rows M-49/FP2b and M-49/FP2c).
 */
export function Sheet({
  open,
  onOpenChange,
  trigger,
  side = "right",
  title,
  description,
  children,
  material = "solid",
  initialFocus,
  className,
  panelClassName,
  width,
  hideHeader = false,
}: SheetProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const { attachPopup, keepOpen } =
    useKeepOpenOnInnerLayerOutsidePress(popupRef)
  return (
    <BaseDialog.Root
      {...(open !== undefined ? { open } : {})}
      onOpenChange={(next, details) => {
        if (keepOpen(next, details)) return
        onOpenChange?.(next)
      }}
    >
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={backdropClass} />
        <BaseDialog.Popup
          aria-modal="true"
          ref={attachPopup}
          initialFocus={
            initialFocus ??
            (() => focusFirstIn(bodyRef.current) ?? popupRef.current ?? true)
          }
          onKeyDown={(event) => containModalTab(event, popupRef.current)}
          className={cn(
            "z-dialog text-fg shadow-overlay fixed flex flex-col overflow-y-auto border-border transition-transform duration-(--sf-duration-slow) ease-(--sf-ease) outline-none",
            materialClass(material),
            sideClass[side],
            side !== "bottom" && (width ?? DEFAULT_WIDTH),
            className,
            panelClassName
          )}
        >
          {hideHeader ? (
            <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
          ) : (
            <div className="flex items-start justify-between gap-4 border-b border-border p-4">
              <div className="min-w-0 space-y-1">
                <BaseDialog.Title className="font-display text-fg text-base font-semibold">
                  {title}
                </BaseDialog.Title>
                {description ? (
                  <BaseDialog.Description className="text-fg-muted text-sm">
                    {description}
                  </BaseDialog.Description>
                ) : null}
              </div>
              <BaseDialog.Close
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
          )}
          <div
            ref={bodyRef}
            className={cn("flex-1", hideHeader ? "p-0" : "p-4")}
          >
            {children}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
