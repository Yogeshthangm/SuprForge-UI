"use client"

import { useId, useRef, useState } from "react"

import { Button } from "../components/button"
import { Dialog } from "../components/dialog"
import { Textarea } from "../components/input"
import { cn } from "../lib/cn"

export interface DecisionActionsProps {
  onApprove: () => void | Promise<void>
  /** Called with the reason (untouched, as typed) when the dialog was used. */
  onReject: (reason?: string) => void | Promise<void>
  approveLabel?: string
  rejectLabel?: string
  /** Reject opens a dialog that asks for a reason before it calls `onReject`. */
  requireReasonOnReject?: boolean
  /** Why this person may not approve: Approve is disabled and the text stands before the buttons. Reject stays open. */
  approveBlocked?: string
  /** The action in flight: its button shows a spinner and both buttons are disabled. */
  pending?: "approve" | "reject"
  className?: string
}

const REASON_MAX = 1000

/** Approve and Reject buttons for a request; Reject can ask for a required reason first. */
export function DecisionActions({
  onApprove,
  onReject,
  approveLabel = "Approve",
  rejectLabel = "Reject",
  requireReasonOnReject = false,
  approveBlocked,
  pending,
  className,
}: DecisionActionsProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | undefined>()
  const [submitting, setSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const blockedId = useId()
  const busy = pending !== undefined || submitting

  const close = () => {
    setOpen(false)
    setReason("")
    setError(undefined)
  }
  const submit = async () => {
    // One request at a time: a second click before the parent sets `pending` is ignored.
    if (submittingRef.current) return
    // The reason is a note: required (not blank) but never trimmed or rewritten.
    if (reason.trim().length === 0) {
      setError("Enter a reason")
      return
    }
    submittingRef.current = true
    setSubmitting(true)
    try {
      await onReject(reason)
      close()
    } catch {
      // The dialog stays open with the reason; the caller reports the failure.
      setError("Could not reject. Try again.")
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }
  const guarded = async (fn: () => void | Promise<void>) => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)
    try {
      await fn()
    } catch {
      // The caller owns reporting a failed decision; do not leave an unhandled rejection.
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <div
      data-slot="decision-actions"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {approveBlocked ? (
        <span id={blockedId} className="text-fg-muted text-xs">
          {approveBlocked}
        </span>
      ) : null}
      <Button
        variant="primary"
        disabled={busy || Boolean(approveBlocked)}
        aria-describedby={approveBlocked ? blockedId : undefined}
        loading={pending === "approve"}
        onClick={() => void guarded(onApprove)}
      >
        {approveLabel}
      </Button>
      <Button
        variant="danger"
        disabled={busy}
        loading={pending === "reject"}
        onClick={() =>
          requireReasonOnReject
            ? setOpen(true)
            : void guarded(() => onReject())
        }
      >
        {rejectLabel}
      </Button>
      {requireReasonOnReject ? (
        <Dialog
          open={open}
          onOpenChange={(next) => {
            if (next) setOpen(true)
            else if (!submitting) close()
          }}
          title={rejectLabel}
          footer={
            <>
              <Button variant="secondary" disabled={submitting} onClick={close}>
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={pending === "reject" || submitting}
                disabled={submitting}
                onClick={() => void submit()}
              >
                {rejectLabel}
              </Button>
            </>
          }
        >
          <Textarea
            label="Reason"
            required
            maxLength={REASON_MAX}
            value={reason}
            disabled={submitting}
            error={error}
            onChange={(event) => {
              setReason(event.target.value)
              if (error) setError(undefined)
            }}
          />
        </Dialog>
      ) : null}
    </div>
  )
}
