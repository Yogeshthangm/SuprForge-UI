"use client"

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog"
import { useRef, type ReactElement, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { Button } from "./button"
import {
  backdropClass,
  containModalTab,
  dialogTitleClass,
  modalFrame,
} from "./overlay-shared"

export interface AlertDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Element that opens the dialog, drawn by Base UI through its `render` prop: it must pass on the props and the ref it
   * receives (an intrinsic element and the kit `Button`, `IconButton` and `TokenIconButton` do); one that drops them
   * never opens the dialog. Omit for a controlled dialog.
   */
  trigger?: ReactElement
  title: ReactNode
  description?: ReactNode
  /**
   * Opt-in: content rendered after the Description, inside the popup but outside the Description (which is a `p`), for
   * a `dl` or other block content.
   */
  details?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  tone?: "danger" | "accent"
  onConfirm: () => void
}

/**
 * Confirmation dialog on Base UI AlertDialog (role="alertdialog", no outside-click dismissal). Both actions are the
 * library Button (rendered through Base UI `render`); focus starts on Cancel, the safe action; Tab wraps synchronously
 * inside it (`containModalTab`).
 */
export function AlertDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  details,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
}: AlertDialogProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  return (
    <BaseAlertDialog.Root
      {...(open !== undefined ? { open } : {})}
      {...(onOpenChange
        ? { onOpenChange: (next: boolean) => onOpenChange(next) }
        : {})}
    >
      {trigger ? <BaseAlertDialog.Trigger render={trigger} /> : null}
      <BaseAlertDialog.Portal>
        <BaseAlertDialog.Backdrop className={backdropClass} />
        <BaseAlertDialog.Popup
          aria-modal="true"
          ref={popupRef}
          onKeyDown={(event) => containModalTab(event, popupRef.current)}
          className={cn(
            modalFrame,
            "sf-mat-solid w-[min(28rem,calc(100vw-2rem))] p-6"
          )}
        >
          <BaseAlertDialog.Title
            className={cn(
              dialogTitleClass,
              "leading-[var(--sf-dialog-title-leading,calc(1.75/1.125))]"
            )}
          >
            {title}
          </BaseAlertDialog.Title>
          {description ? (
            <BaseAlertDialog.Description className="text-fg-muted mt-2 text-sm">
              {description}
            </BaseAlertDialog.Description>
          ) : null}
          {details ? (
            <div data-slot="alert-dialog-details" className="mt-4">
              {details}
            </div>
          ) : null}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <BaseAlertDialog.Close render={<Button variant="secondary" />}>
              {cancelLabel}
            </BaseAlertDialog.Close>
            <BaseAlertDialog.Close
              render={
                <Button variant={tone === "danger" ? "danger" : "primary"} />
              }
              onClick={onConfirm}
            >
              {confirmLabel}
            </BaseAlertDialog.Close>
          </div>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Portal>
    </BaseAlertDialog.Root>
  )
}
