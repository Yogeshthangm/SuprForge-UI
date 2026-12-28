"use client"

import { useState, type JSX, type ReactNode } from "react"

import { Alert } from "../components/alert"
import { Button } from "../components/button"
import { Dialog } from "../components/dialog"
import { Textarea } from "../components/input"
import { errorText } from "../lib/error-text"

/*
 * ReasonDialog: a Dialog that asks why and then runs one write (reject, reverse, stop). A refusal shows here and the
 * dialog stays open; `children` are boxes above the reason. From SuprOS (finance-stock-value/reason-dialog).
 */

export function ReasonDialog({
  title,
  description,
  label,
  action,
  tone = "danger",
  children,
  onRun,
  onClose,
}: {
  title: string
  description: string
  /** The name of the reason's box. */
  label: string
  /** The words of the button that runs it. */
  action: string
  /** The button's look: `danger` (default) for an undo or a removal, `primary` for the rest. */
  tone?: "danger" | "primary"
  children?: ReactNode
  /** Runs the write; answers a problem to show, or nothing once it is saved. */
  onRun: (reason: string) => Promise<string | void>
  onClose: () => void
}): JSX.Element {
  const [reason, setReason] = useState("")
  const [tried, setTried] = useState(false)
  const [running, setRunning] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const missing = reason.trim() === ""
  const submit = async () => {
    setTried(true)
    if (missing) return
    setProblem(null)
    setRunning(true)
    try {
      const said = await onRun(reason.trim())
      if (said) setProblem(said)
      else onClose()
    } catch (err) {
      setProblem(errorText(err))
    } finally {
      setRunning(false)
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(o) => {
        if (!o) onClose()
      }}
      title={title}
      description={description}
    >
      <div className="flex flex-col gap-4">
        {problem ? (
          <Alert tone="danger" size="compact">
            {problem}
          </Alert>
        ) : null}
        {children}
        <Textarea
          label={label}
          required
          rows={3}
          maxLength={400}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          {...(tried && missing ? { error: "Say why" } : {})}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" padding="wide" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={tone}
            padding="wide"
            loading={running}
            disabled={running}
            onClick={() => void submit()}
          >
            {action}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
