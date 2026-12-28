"use client"

import type { ReactNode } from "react"

import { Dialog } from "../components/dialog"
import { RecordDetails } from "./record-details"

export interface RecordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** An image or preview shown above the details. */
  media?: ReactNode
  details: { label: string; value: ReactNode }[]
  /** The footer: buttons. */
  actions?: ReactNode
}

/** A read-only view of one record in a dialog: media on top, then the label/value list. */
export function RecordDialog({
  open,
  onOpenChange,
  title,
  description,
  media,
  details,
  actions,
}: RecordDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={actions}
    >
      <div className="flex flex-col gap-4">
        {media ? <div data-slot="record-dialog-media">{media}</div> : null}
        <RecordDetails
          items={details.map((d, i) => ({
            key: `${i}-${d.label}`,
            label: d.label,
            value: d.value,
          }))}
        />
      </div>
    </Dialog>
  )
}
