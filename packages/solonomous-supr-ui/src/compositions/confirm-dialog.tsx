"use client"

import type { ReactElement, ReactNode } from "react"

import { AlertDialog } from "../components/alert-dialog"

export interface ConfirmDetail {
  label: string
  value: ReactNode
}

/** A description list of label and value rows, for the `details` slot of a confirm. */
export function ConfirmDetails({ details }: { details: ConfirmDetail[] }) {
  return (
    <dl
      data-slot="confirm-details"
      className="divide-border-subtle flex flex-col divide-y text-sm"
    >
      {details.map((d, i) => (
        <div key={i} className="flex justify-between gap-4 py-2">
          <dt className="text-fg-subtle">{d.label}</dt>
          <dd className="text-fg text-right">{d.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export interface ConfirmDialogProps {
  /** Controlled open state, or pass `trigger` and let the dialog manage it. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: ReactElement
  /** A question that names the action and its object ("Delete 3 invoices?"). */
  title: ReactNode
  /** What will happen, and whether it can be undone. */
  description?: ReactNode
  /** Facts about what is affected, shown as a description list under the description. */
  details?: ConfirmDetail[]
  /** The confirm button says the verb ("Delete invoices"), not "OK". */
  confirmLabel: string
  cancelLabel?: string
  /** `danger` (default) for destructive or irreversible actions; `accent` for a plain confirmation. */
  tone?: "danger" | "accent"
  onConfirm: () => void
}

/**
 * Confirm a consequential action. A modal `alertdialog` (focus starts on Cancel, the safe choice; Escape and Cancel
 * dismiss; there is no outside-click dismissal). The confirm button names the action. For dangerous or irreversible
 * work always use this rather than a bare button or `window.confirm`.
 */
export function ConfirmDialog({
  tone = "danger",
  details,
  ...props
}: ConfirmDialogProps) {
  return (
    <AlertDialog
      tone={tone}
      {...(details && details.length > 0
        ? { details: <ConfirmDetails details={details} /> }
        : {})}
      {...props}
    />
  )
}
