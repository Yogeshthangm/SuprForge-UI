"use client"

import { useState, type JSX, type ReactNode } from "react"

import { Alert } from "../components/alert"
import { Button } from "../components/button"
import { Checkbox } from "../components/checkbox"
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
  cancelLabel = "Cancel",
  maxLength = 400,
  missingText = "Say why",
  optional = false,
  tick,
  children,
  onRun,
  onClose,
}: {
  title: string
  /** What happens, in words. */
  description?: ReactNode
  /** The name of the reason's box. */
  label: string
  /** The words of the button that runs it. */
  action: string
  /** The button's look: `danger` (default) for an undo or a removal, `primary` for the rest. */
  tone?: "danger" | "primary"
  /** The words of the button that leaves things as they are. */
  cancelLabel?: string
  /** The most characters the reason may have. */
  maxLength?: number
  /** Shown on the box when it is left empty. */
  missingText?: string
  /** The reason may be left empty; `onRun` then gets "". */
  optional?: boolean
  /** The words of a box to tick before the action runs. */
  tick?: string
  children?: ReactNode
  /** Runs the write; answers a problem to show, or nothing once it is saved. */
  onRun: (reason: string) => Promise<string | void>
  onClose: () => void
}): JSX.Element {
  const [reason, setReason] = useState("")
  const [tried, setTried] = useState(false)
  const [running, setRunning] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [ticked, setTicked] = useState(false)
  const missing = !optional && reason.trim() === ""
  const submit = async () => {
    setTried(true)
    if (missing) return
    if (tick && !ticked) return setProblem("Tick the box to go on.")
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
          required={!optional}
          rows={3}
          maxLength={maxLength}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          {...(tried && missing ? { error: missingText } : {})}
        />
        {tick ? (
          <Checkbox
            label={tick}
            checked={ticked}
            onCheckedChange={(on) => setTicked(on === true)}
          />
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" padding="wide" onClick={onClose}>
            {cancelLabel}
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
