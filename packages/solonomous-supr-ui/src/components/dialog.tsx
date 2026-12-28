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
import { TokenIconButton, type IconButtonGeometry } from "./button"
import {
  backdropClass,
  containModalTab,
  dialogTitleClass,
  focusFirstIn,
  modalFrame,
  useKeepOpenOnInnerLayerOutsidePress,
} from "./overlay-shared"

export interface DialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Called when the open or close animation has finished (Base UI `onOpenChangeComplete`), with the new state: clear a
   * record the dialog showed after it has closed, instead of holding it through the close animation.
   */
  onOpenChangeComplete?: (open: boolean) => void
  /**
   * Element that opens the dialog, drawn by Base UI through its `render` prop: it must pass on the props and the ref it
   * receives (an intrinsic element and the kit `Button`, `IconButton` and `TokenIconButton` do); one that drops them
   * never opens the dialog. Omit for a controlled dialog.
   */
  trigger?: ReactElement
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  material?: Material
  /**
   * Element focused when the dialog opens. Default: the first focusable element of the BODY (a form field), else the
   * dialog itself so its title is read — never the Close button. A ref focuses that element; `true` = Base UI default.
   */
  initialFocus?: RefObject<HTMLElement | null> | boolean
  /**
   * The frame. `md` (default): today's dialog, `min(32rem, 100vw - 2rem)` wide, as tall as its content. `xl` (opt-in):
   * a large window `min(1100px, 96vw)` wide and `min(820px, 90dvh)` tall whose body is the scroll area, between the
   * header and the footer (the settings window, DS-S-10). `className` cannot do this: `cn` has no class merge, so a
   * second width competes with the frame's own, and the body takes no class. `full` (opt-in): the whole window but a
   * rim of 1rem, at most 1680px wide, and the whole screen below `sm`; its body scrolls as `xl`'s does, and is as tall
   * as the frame, so that columns of `h-full` inside it can scroll by themselves.
   */
  size?: "md" | "xl" | "full"
  /** Controls of the window itself, in the header beside Close (show or hide a panel). Never focused on opening. */
  actions?: ReactNode
  /** The same at the start of the header, before the title: the control of a panel on that side. */
  startActions?: ReactNode
  className?: string
}

/** The md frame's width, which the xl frame replaces (never both: `cn` does not merge classes). */
const MD_WIDTH = "w-[min(32rem,calc(100vw-2rem))]"
const XL_FRAME = "flex h-[min(820px,90dvh)] w-[min(1100px,96vw)] flex-col"
const FULL_FRAME =
  "flex h-[calc(100dvh-2rem)] w-[min(1680px,calc(100vw-2rem))] flex-col max-sm:h-dvh max-sm:max-h-none max-sm:w-screen max-sm:rounded-none"
const XL_BODY = "min-h-0 flex-1 overflow-y-auto"

/*
 * The Close button (P5). Its box and radius read optional tokens whose fallbacks are the sm icon button it was
 * (`size-control-sm`, the control radius), so Atlas and WebAlly glass are unchanged:
 *   --sf-dialog-close-size    the square box (fallback --sf-control-h-sm)
 *   --sf-radius-dialog-close  its radius (fallback --sf-radius-control)
 * SuprWorks sets ui-v1's dialog.tsx Close: the bare 16 px X (`size-4` icon, no padding), `rounded-xs` (2 px); with the
 * -mt-2 -mr-2 pull its top-right corner sits 16 px inside the frame, as ui-v1's `absolute top-4 right-4`. A centred
 * ::after keeps the target at least 24 x 24 (WCAG 2.5.8) without moving anything.
 */
const CLOSE_GEOMETRY: IconButtonGeometry = {
  box: "size-[var(--sf-dialog-close-size,var(--sf-control-h-sm))]",
  radius: "rounded-[var(--sf-radius-dialog-close,var(--sf-radius-control))]",
}
/*
 * P7, the ui-v1 header (F2e phone dialog). Optional tokens, each read with today's value as the fallback (Atlas and
 * WebAlly glass leave them unset, so they render as before):
 *   --sf-dialog-close-position  the Close's position (fallback relative: in the header row, as before). SuprWorks sets
 *                               absolute: ui-v1's Close is `absolute top-4 right-4`, out of the flow, so the header takes
 *                               the full width and a description wraps as it did there.
 *   --sf-dialog-close-inset     its top and right offsets (fallback auto: no offset). With the -mt-2 -mr-2 pull, 24 px
 *                               puts the corner 16 px inside the frame, where it is today.
 *   --sf-dialog-close-fg, --sf-dialog-close-opacity, --sf-dialog-close-text
 *                               the X's colour (fallback currentColor: the button's fg-muted), the resting opacity
 *                               (fallback 1) and the font size (fallback the sm control text). SuprWorks: ui-v1's
 *                               inherited foreground at `opacity-70`, full on hover, and the inherited 16 px.
 *   --sf-dialog-header-gap      title to description (fallback 4 px, space-y-1). SuprWorks: ui-v1 `gap-2`.
 *   --sf-dialog-header-align-narrow  the header's text alignment below sm (fallback inherit). SuprWorks: ui-v1
 *                               `text-center sm:text-left`.
 *   --sf-dialog-header-title-leading  the Dialog title's line height, over the --sf-dialog-title-leading AlertDialog
 *                               shares (fallback that token, then 1.25). SuprWorks: ui-v1 DialogTitle `leading-none`.
 * The position is an arbitrary property in place of `relative`: Tailwind orders arbitrary properties before utilities,
 * so a plain `relative` would outrank it. The ::after hit area needs a positioned box, which both values give.
 */
const CLOSE_HIT =
  "[position:var(--sf-dialog-close-position,relative)] top-[var(--sf-dialog-close-inset,auto)] right-[var(--sf-dialog-close-inset,auto)] after:absolute after:top-1/2 after:left-1/2 after:-translate-1/2 after:size-full after:min-h-6 after:min-w-6"
const CLOSE_LOOK =
  "text-fg-muted hover:text-fg opacity-[var(--sf-dialog-close-opacity,1)] hover:opacity-100 " +
  "[font-size:var(--sf-dialog-close-text,var(--sf-control-text-sm,calc(var(--sf-text-xs)_+_var(--sf-control-text,var(--sf-text-sm))_-_var(--sf-text-sm))))]"
/*
 * The X's own colour: --sf-dialog-close-fg, fallback currentColor (the button's fg-muted, fg on hover, as before). It is
 * on the glyph, not the button: an arbitrary colour class on the button would sort before the ghost variant's
 * `text-fg` and lose to it.
 */
const CLOSE_GLYPH = "text-[color:var(--sf-dialog-close-fg,currentColor)]"

/**
 * Modal dialog on Base UI Dialog: focus trap (Tab wraps synchronously inside the dialog, `containModalTab`), Escape,
 * outside click, focus returns to the trigger, labelled by its title. Atlas geometry: `--sf-radius-dialog`,
 * `--sf-shadow-dialog` (modalFrame). An outside click closes only the topmost open layer: one that only closes a kit list
 * or a Popover open inside it leaves the dialog open (1.1.0, `useKeepOpenOnInnerLayerOutsidePress`, rows M-49/FP2b and
 * M-49/FP2c).
 */
export function Dialog({
  open,
  onOpenChange,
  onOpenChangeComplete,
  trigger,
  title,
  description,
  children,
  footer,
  material = "solid",
  initialFocus,
  size = "md",
  actions,
  startActions,
  className,
}: DialogProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const { attachPopup, keepOpen } =
    useKeepOpenOnInnerLayerOutsidePress(popupRef)
  const large = size !== "md"
  return (
    <BaseDialog.Root
      {...(open !== undefined ? { open } : {})}
      onOpenChange={(next, details) => {
        if (keepOpen(next, details)) return
        onOpenChange?.(next)
      }}
      {...(onOpenChangeComplete ? { onOpenChangeComplete } : {})}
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
          {...(large ? { "data-size": size } : {})}
          className={cn(
            large
              ? cn(
                  modalFrame.replace(MD_WIDTH, ""),
                  size === "full" ? FULL_FRAME : XL_FRAME
                )
              : modalFrame,
            materialClass(material),
            size === "full" ? "p-4 sm:p-6" : "p-6",
            className
          )}
        >
          <div className="flex items-start justify-between gap-4">
            {startActions ? (
              <div className="-mt-2 flex shrink-0 items-center gap-2">
                {startActions}
              </div>
            ) : null}
            {/* flex-1: the header fills the row (nothing visible moves while the Close is in the row; once it is out of
                the flow, the header still spans the frame, so a centred header is centred in the dialog). */}
            <div className="min-w-0 flex-1 space-y-[var(--sf-dialog-header-gap,calc(var(--spacing)*1))] max-sm:[text-align:var(--sf-dialog-header-align-narrow,inherit)]">
              <BaseDialog.Title
                className={cn(
                  dialogTitleClass,
                  "leading-[var(--sf-dialog-header-title-leading,var(--sf-dialog-title-leading,1.25))]"
                )}
              >
                {title}
              </BaseDialog.Title>
              {description ? (
                <BaseDialog.Description className="text-fg-muted text-sm">
                  {description}
                </BaseDialog.Description>
              ) : null}
            </div>
            {actions ? (
              <div className="-mt-2 flex shrink-0 items-center gap-2">
                {actions}
              </div>
            ) : null}
            <BaseDialog.Close
              render={
                <TokenIconButton
                  label="Close"
                  size="sm"
                  geometry={CLOSE_GEOMETRY}
                  className={cn("-mt-2 -mr-2", CLOSE_LOOK, CLOSE_HIT)}
                >
                  <X aria-hidden className={CLOSE_GLYPH} />
                </TokenIconButton>
              }
            />
          </div>
          {children ? (
            <div ref={bodyRef} className={cn("mt-4", large && XL_BODY)}>
              {children}
            </div>
          ) : null}
          {footer ? (
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              {footer}
            </div>
          ) : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/** Closes the nearest Dialog or Sheet; renders its child (e.g. a Button) as the close control. */
export function DialogClose({ children }: { children: ReactElement }) {
  return <BaseDialog.Close render={children} />
}
