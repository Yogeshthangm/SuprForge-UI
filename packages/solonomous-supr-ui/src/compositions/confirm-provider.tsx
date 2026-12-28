"use client"

import { CircleAlert, Check, Info, TriangleAlert } from "lucide-react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { AlertDialog } from "../components/alert-dialog"
import { cn } from "../lib/cn"
import { ConfirmDetails, type ConfirmDetail } from "./confirm-dialog"

/**
 * ConfirmProvider + useConfirm: an awaitable question, `await confirm({ title, body, variant })` resolves `true` when
 * confirmed and `false` on Cancel or Escape. For actions that need a yes but not a typed word (deactivate, sign out,
 * create a link).
 *
 * A wrapper over the pack `AlertDialog` (`role="alertdialog"`, no outside-click dismissal, focus starts on Cancel so
 * Enter never confirms by accident). The old HRMS call signature is kept (`body`, `variant`, `wide`), and the pack
 * names (`description`, `tone`) are accepted too; when both are given the old name wins. One provider per app;
 * `useMaybeConfirm` is for components that only sometimes ask.
 */
export type ConfirmTone = "primary" | "danger" | "warning" | "info"

export interface ConfirmOptions {
  title: ReactNode
  /** What will happen. */
  body?: ReactNode
  /** Pack name for `body`. */
  description?: ReactNode
  /** Default "Confirm" ("OK" for the info tone). */
  confirmLabel?: string
  /** Default "Cancel". */
  cancelLabel?: string
  variant?: ConfirmTone
  /** Pack name for `variant`. */
  tone?: ConfirmTone
  /** Facts about what is affected, shown as a description list under the body. */
  details?: ConfirmDetail[]
  /** Accepted for old call sites; the pack dialog has one width. */
  wide?: boolean
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>

const ConfirmContext = createContext<ConfirmFn | null>(null)

const LOOK: Record<ConfirmTone, { icon: typeof Check; circle: string }> = {
  danger: { icon: TriangleAlert, circle: "bg-danger-soft text-danger-text" },
  warning: { icon: CircleAlert, circle: "bg-warning-soft text-warning-text" },
  primary: { icon: Check, circle: "bg-surface-2 text-fg" },
  info: { icon: Info, circle: "bg-info-soft text-info-text" },
}

interface Pending {
  options: ConfirmOptions
  resolve: (ok: boolean) => void
}

/** Hosts `useConfirm()` for everything below it. Mount once per app. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<ConfirmOptions | null>(null)
  const [open, setOpen] = useState(false)
  const pending = useRef<Pending | null>(null)

  // Unmounting with a question open must not leave its promise hanging: it resolves as cancelled.
  useEffect(
    () => () => {
      pending.current?.resolve(false)
      pending.current = null
    },
    []
  )

  const confirm = useCallback<ConfirmFn>(
    (options) =>
      new Promise<boolean>((resolve) => {
        // A second question while one is open cancels the first.
        pending.current?.resolve(false)
        pending.current = { options, resolve }
        setShown(options)
        setOpen(true)
      }),
    []
  )

  // Settle once: confirming closes the dialog, which also reports `open = false`; only the first answer counts.
  const settle = (ok: boolean) => {
    const current = pending.current
    pending.current = null
    current?.resolve(ok)
    setOpen(false)
  }

  const tone: ConfirmTone = shown?.variant ?? shown?.tone ?? "primary"
  const look = LOOK[tone]
  const Glyph = look.icon

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {shown ? (
        <AlertDialog
          open={open}
          onOpenChange={(next) => {
            if (!next) settle(false)
          }}
          tone={tone === "danger" ? "danger" : "accent"}
          title={
            <span className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
                  look.circle
                )}
              >
                <Glyph className="size-5" />
              </span>
              <span>{shown.title}</span>
            </span>
          }
          description={shown.body ?? shown.description}
          {...(shown.details && shown.details.length > 0
            ? { details: <ConfirmDetails details={shown.details} /> }
            : {})}
          confirmLabel={
            shown.confirmLabel ?? (tone === "info" ? "OK" : "Confirm")
          }
          cancelLabel={shown.cancelLabel ?? "Cancel"}
          onConfirm={() => settle(true)}
        />
      ) : null}
    </ConfirmContext.Provider>
  )
}

/** The confirm when a `<ConfirmProvider>` is above, else null. */
export function useMaybeConfirm(): ConfirmFn | null {
  return useContext(ConfirmContext)
}

/** `await confirm({ title, body, variant: "danger" })` resolves true when confirmed. */
export function useConfirm(): ConfirmFn {
  const fn = useContext(ConfirmContext)
  if (!fn) throw new Error("useConfirm needs <ConfirmProvider> above it")
  return fn
}
