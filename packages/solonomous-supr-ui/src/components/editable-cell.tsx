"use client"

import { CircleAlert, Pencil } from "lucide-react"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { Input } from "./input"

/** Two presses this close together are a double press (the browsers' own `dblclick` is not sent for a finger everywhere). */
const DOUBLE_PRESS_MS = 450

/** What a typed text becomes: the value to keep, or why it cannot be kept. */
export type EditableCellParsed<V> =
  { ok: true; value: V } | { ok: false; message: string }

interface EditableCellBase {
  /** What the cell is, with its row ("Date, line 4"): the start of its accessible name. */
  label: string
  /** The value in words, for the accessible name and as the text shown when there is no `children`. "" is empty. */
  text: string
  /** What the cell shows instead of `text`. No control inside: the whole cell is one button. */
  children?: ReactNode
  /** What is missing or doubtful, in words ("No time"): under the value, with an icon, so colour is not the only sign. */
  missing?: string
  /** The value before a person changed it: the cell carries a mark, and its title and description say what it was. */
  was?: string
  /** Shown and not changeable: plain text, no tab stop. */
  readOnly?: boolean
  align?: "left" | "right"
  className?: string
}

export interface EditableTextCellProps<V> extends EditableCellBase {
  /** The text the box opens with. */
  draft: string
  /** Reads what was typed. A refusal keeps the box open with its message. */
  parse: (typed: string) => EditableCellParsed<V>
  /** Runs once with the new value when it was changed and is valid. */
  onCommit: (value: V) => void
  placeholder?: string
  inputMode?: "text" | "decimal" | "numeric"
  maxLength?: number
}

export interface EditableChoiceCellProps extends EditableCellBase {
  /**
   * The kit control that changes the value (a DatePicker, a Select, a Dropdown), drawn while the cell is open. Call
   * `done()` after a choice; it closes the cell and gives the focus back to it.
   */
  editor: (cell: { label: string; done: () => void }) => ReactNode
}

/**
 * A table cell that is edited in place (1.0.0): a value until it is opened, then the kit's own box over it.
 *
 * - Opens on a double click or double tap, on Enter, Space or F2 while it has the focus, and on a screen reader's press.
 *   A single click only gives it the focus, so a table can be read and scrolled without changing anything.
 * - `EditableTextCell` holds a text box: Enter and leaving the box keep the value, Escape puts it back, Tab keeps it and
 *   goes on to the next cell. A text that `parse` refuses keeps the box open and says why.
 * - `EditableChoiceCell` holds any kit picker. Escape with its list closed, or a press outside it, closes the cell.
 * - It stores nothing: the caller changes `text` when the value is saved.
 */
function CellButton({
  cell,
  open,
  buttonRef,
}: {
  cell: EditableCellBase
  open: () => void
  buttonRef: React.RefObject<HTMLButtonElement | null>
}) {
  const { label, text, children, missing, was, readOnly, align } = cell
  const wasId = useId()
  const last = useRef(0)
  const content = (
    <>
      {children ??
        (text || (missing ? null : <span className="text-fg-subtle">–</span>))}
      {missing ? (
        <span
          className={cn(
            "text-danger-text flex items-start gap-1 text-xs whitespace-normal",
            align === "right" && "justify-end"
          )}
        >
          <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
          {missing}
        </span>
      ) : null}
    </>
  )
  const box = cn(
    "block w-full min-w-0 wrap-anywhere",
    align === "right" ? "text-right tabular-nums" : "text-left",
    cell.className
  )
  if (readOnly)
    return (
      <span data-slot="editable-cell" data-readonly="" className={box}>
        {content}
      </span>
    )
  return (
    <button
      ref={buttonRef}
      type="button"
      data-slot="editable-cell"
      {...(missing ? { "data-missing": "" } : {})}
      {...(was !== undefined ? { "data-changed": "" } : {})}
      aria-label={`${label}: ${[missing, text].filter(Boolean).join(", ") || "empty"}`}
      aria-describedby={was !== undefined ? wasId : undefined}
      title={was !== undefined ? `Was: ${was || "empty"}` : "Double click to edit"}
      onClick={(e) => {
        // a keyboard's or a screen reader's press has no click count: it opens the cell at once
        if (e.detail === 0) return open()
        const now = Date.now()
        if (now - last.current < DOUBLE_PRESS_MS) {
          last.current = 0
          open()
        } else last.current = now
      }}
      onKeyDown={(e) => {
        if (e.key === "F2") {
          e.preventDefault()
          open()
        }
      }}
      className={cn(
        box,
        "group/cell rounded-control -mx-1.5 -my-1 min-h-7 w-[calc(100%+0.75rem)] cursor-cell touch-manipulation border border-transparent px-1.5 py-1 outline-none select-none",
        "hover:border-border-strong focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
      )}
    >
      {content}
      {was !== undefined ? (
        <>
          <Pencil
            aria-hidden
            className="text-fg-muted ms-1 inline size-3 align-baseline"
          />
          <span id={wasId} hidden>{`Changed. The file says ${was || "nothing"}.`}</span>
        </>
      ) : null}
    </button>
  )
}

/** Closing gives the focus back to the cell, but only when it was in the cell: never taken from where a person went. */
function useCellOpen() {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)
  useEffect(() => {
    if (open || !refocus.current) return
    refocus.current = false
    buttonRef.current?.focus({ preventScroll: true })
  }, [open])
  return {
    open,
    buttonRef,
    show: () => setOpen(true),
    close: (giveBack: boolean) => {
      refocus.current = giveBack
      setOpen(false)
    },
  }
}

/** A cell whose value is typed (see `EditableCellBase` for what every cell shares). */
export function EditableTextCell<V>(props: EditableTextCellProps<V>) {
  const cell = useCellOpen()
  if (!cell.open || props.readOnly)
    return (
      <CellButton cell={props} open={cell.show} buttonRef={cell.buttonRef} />
    )
  return <TextEditor {...props} close={cell.close} />
}

function TextEditor<V>({
  label,
  draft,
  parse,
  onCommit,
  placeholder,
  inputMode,
  maxLength,
  align,
  close,
}: EditableTextCellProps<V> & { close: (giveBack: boolean) => void }) {
  const [typed, setTyped] = useState(draft)
  const [error, setError] = useState<string | null>(null)
  const errorId = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  // Enter closes the box, and the box going away blurs it: the value is kept once
  const settled = useRef(false)

  useEffect(() => {
    const input = boxRef.current?.querySelector("input")
    input?.focus({ preventScroll: true })
    input?.select()
  }, [])

  const keep = (giveBack: boolean) => {
    if (settled.current) return
    if (typed === draft) {
      settled.current = true
      return close(giveBack)
    }
    const read = parse(typed)
    if (!read.ok) return setError(read.message)
    settled.current = true
    onCommit(read.value)
    close(giveBack)
  }
  return (
    <div ref={boxRef} data-slot="editable-cell-editor" className="min-w-24">
      <Input
        aria-label={label}
        controlSize="sm"
        value={typed}
        // not Input's own `error`: that makes the box anew when it comes or goes, and the person loses the cursor
        {...(error ? { "aria-invalid": true, "aria-describedby": errorId } : {})}
        {...(placeholder ? { placeholder } : {})}
        {...(inputMode ? { inputMode } : {})}
        {...(maxLength ? { maxLength } : {})}
        autoComplete="off"
        className={align === "right" ? "text-right tabular-nums" : ""}
        onChange={(e) => {
          setTyped(e.target.value)
          setError(null)
        }}
        onBlur={() => keep(false)}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === "Enter") {
            e.preventDefault()
            keep(true)
          } else if (e.key === "Escape") {
            e.preventDefault()
            e.stopPropagation()
            settled.current = true
            close(true)
          }
        }}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-danger-text mt-1 text-xs">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** A cell whose value is chosen in a kit picker (see `EditableCellBase` for what every cell shares). */
export function EditableChoiceCell(props: EditableChoiceCellProps) {
  const cell = useCellOpen()
  if (!cell.open || props.readOnly)
    return (
      <CellButton cell={props} open={cell.show} buttonRef={cell.buttonRef} />
    )
  return <ChoiceEditor {...props} close={cell.close} />
}

function ChoiceEditor({
  label,
  editor,
  close,
}: EditableChoiceCellProps & { close: (giveBack: boolean) => void }) {
  const boxRef = useRef<HTMLDivElement>(null)
  // A press in the picker's own popup is inside the cell for React (events pass through portals), not for the document.
  const inside = useRef(false)
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  })

  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    // the picker opens with the cell, so a double press leads straight to the choices
    const ready = () => {
      const control = box.querySelector<HTMLInputElement | HTMLButtonElement>(
        "input:not([type=hidden]), button"
      )
      return control?.disabled ? null : control
    }
    const show = () => {
      const control = ready()
      control?.focus({ preventScroll: true })
      // a picker with a search box opens on the press, a plain one on the click
      if (control instanceof HTMLInputElement)
        control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }))
      control?.click()
    }
    if (ready()) return show()
    // a picker that is still loading its choices opens once it has them, and has put its own handlers in place
    let later: ReturnType<typeof setTimeout> | undefined
    const waiting = new MutationObserver(() => {
      if (!ready()) return
      waiting.disconnect()
      later = setTimeout(show, 50)
    })
    waiting.observe(box, { childList: true, subtree: true, attributes: true })
    return () => {
      waiting.disconnect()
      clearTimeout(later)
    }
  }, [])
  useEffect(() => {
    const pressed = () => {
      if (!inside.current) closeRef.current(false)
      inside.current = false
    }
    // bubbles to the document after React's own handlers on the root
    document.addEventListener("pointerdown", pressed)
    return () => document.removeEventListener("pointerdown", pressed)
  }, [])

  return (
    <div
      ref={boxRef}
      data-slot="editable-cell-editor"
      className="min-w-40"
      onPointerDownCapture={() => {
        inside.current = true
      }}
      onKeyDown={(e) => {
        const popupOpen =
          boxRef.current?.querySelector("[aria-expanded=true]") != null
        if (e.key === "Escape" && !popupOpen) {
          e.preventDefault()
          e.stopPropagation()
          close(true)
        }
      }}
      onBlur={(e) => {
        // Tab went on to another control of the page: the cell closes behind it
        const to = e.relatedTarget as HTMLElement | null
        if (
          to &&
          !boxRef.current?.contains(to) &&
          to.closest("[data-slot=editable-cell]")
        )
          close(false)
      }}
    >
      {editor({ label, done: () => close(true) })}
    </div>
  )
}
