"use client"
import { Toolbar } from "@base-ui/react/toolbar"
import {
  ArrowUp,
  Bot,
  Check,
  CircleAlert,
  Loader2,
  Paperclip,
  Square,
  Wrench,
  X,
} from "lucide-react"
import {
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type DragEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { materialClass, type Material } from "../lib/material"
import { Badge, type BadgeTone } from "./badge"
import { Button, IconButton, type IconButtonProps } from "./button"
import { Input } from "./input"
import {
  RowCtx,
  TranscriptCtx,
  defaultSpeaker,
  type ChatRole,
} from "./chat-context"

export interface ContextChip {
  id: string
  label: string
}

export interface PromptComposerProps {
  onSubmit: (text: string, attachments: File[]) => void
  placeholder?: string
  contextChips?: ContextChip[]
  onRemoveChip?: (id: string) => void
  busy?: boolean
  onStop?: () => void
  material?: Material
  className?: string
  /**
   * `multiline` (default): the autosizing textarea. `single`: a one-line input in a `rounded-surface` surface (the
   * SuprWorks prompt dock): [modeToggle] [leadingIcon] [fileChip] input [actions].
   */
  variant?: "multiline" | "single"
  /** Controlled text. Omit both `value` and `onValueChange` and the composer keeps its own text. */
  value?: string
  onValueChange?: (value: string) => void
  /** The composer cannot be typed into or submitted. */
  disabled?: boolean
  /** Escape inside the input. */
  onEscape?: () => void
  /**
   * Files dropped onto the surface (a drop attaches the files instead of letting the browser navigate to them; ignored
   * while `disabled`). Without it, dropped files join the attachments like the attach button's.
   */
  onFiles?: (files: File[]) => void
  /** Prompt / Manual switch (the pack `ToggleGroup`). */
  modeToggle?: ReactNode
  /** Leading source icon (the sparkle). */
  leadingIcon?: ReactNode
  /** Attached-file chip, left of the input. */
  fileChip?: ReactNode
  /** Suggestion chips, above the surface. */
  suggestions?: ReactNode
  /** Trailing actions. When given they REPLACE the built-in attach / Send / Stop cluster (Enter still submits). */
  actions?: ReactNode
  /** Hint line below the surface. */
  hint?: ReactNode
  /** Context row above the surface (module chip, Stop agent). */
  contextChip?: ReactNode
  /** Wraps the surface, e.g. `(surface) => <PromptGlow state={run}>{surface}</PromptGlow>`. */
  wrapSurface?: (surface: ReactElement) => ReactNode
  /** Classes of the outer element that holds the context, suggestions, surface and hint (when any of them is used). */
  containerClassName?: string
}

/**
 * Prompt composer: autosizing textarea (or `variant="single"`), attachments, context chips, and the dock slots.
 * Enter submits (not while the IME composes, while `disabled` or `busy`), Shift+Enter adds a line, Escape calls
 * `onEscape`, a file dropped on the surface calls `onFiles`. Without a dock slot the form is the only element.
 */
export function PromptComposer({
  onSubmit,
  placeholder = "Ask anything…",
  contextChips = [],
  onRemoveChip,
  busy,
  onStop,
  material = "solid",
  className,
  variant = "multiline",
  value,
  onValueChange,
  disabled,
  onEscape,
  onFiles,
  modeToggle,
  leadingIcon,
  fileChip,
  suggestions,
  actions,
  hint,
  contextChip,
  wrapSurface,
  containerClassName,
}: PromptComposerProps) {
  const [inner, setInner] = useState("")
  const text = value ?? inner
  const [files, setFiles] = useState<File[]>([])
  const fileRef = useRef<HTMLInputElement>(null)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const id = useId()
  const single = variant === "single"
  const blocked = Boolean(busy || disabled)

  function setText(next: string) {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }
  function grow() {
    const el = areaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }
  function submit() {
    const t = text.trim()
    if (!t || blocked) return
    onSubmit(t, files)
    setText("")
    setFiles([])
    if (!single) requestAnimationFrame(grow)
  }
  function onKey(e: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) {
    if (e.key === "Enter") {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      if (single || !e.shiftKey) {
        e.preventDefault()
        submit()
      }
    } else if (e.key === "Escape") {
      onEscape?.()
    }
  }
  function onDrop(e: DragEvent<HTMLFormElement>) {
    const dropped = Array.from(e.dataTransfer?.files ?? [])
    if (dropped.length === 0) return
    e.preventDefault() // never let the browser navigate to the dropped file
    if (disabled) return
    if (onFiles) onFiles(dropped)
    else setFiles((fs) => [...fs, ...dropped])
  }

  const dockSlots = (
    <>
      {modeToggle}
      {leadingIcon}
      {fileChip}
    </>
  )
  const surface = (
    <form
      data-slot="prompt-surface"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      className={cn(
        materialClass(material),
        // P4b-2: the border is the optional --sf-prompt-border (SuprWorks: the dock's light and dark hairline colours), else the material's.
        "shadow-2 border border-[var(--sf-prompt-border,var(--sf-mat-border,var(--sf-border)))] focus-within:ring-2 focus-within:ring-ring",
        single
          ? "rounded-surface relative flex items-center gap-3 px-4 py-3"
          : "rounded-overlay flex flex-col gap-2 p-2",
        className
      )}
    >
      {single ? dockSlots : null}
      {contextChips.length + files.length > 0 ? (
        <ul aria-label="Context" className="flex flex-wrap gap-1.5 px-1 pt-1">
          {contextChips.map((c) => (
            <li key={c.id}>
              <Badge tone="accent" className="pr-0.5">
                {c.label}
                {onRemoveChip ? (
                  <IconButton
                    label={`Remove ${c.label}`}
                    size="sm"
                    shape="pill"
                    onClick={() => onRemoveChip(c.id)}
                    className="size-4 text-current [&_svg]:size-3"
                  >
                    <X aria-hidden />
                  </IconButton>
                ) : null}
              </Badge>
            </li>
          ))}
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              <Badge tone="muted" className="pr-0.5">
                <Paperclip aria-hidden className="size-3" />
                {f.name}
                <IconButton
                  label={`Remove ${f.name}`}
                  size="sm"
                  shape="pill"
                  onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}
                  className="size-4 text-current [&_svg]:size-3"
                >
                  <X aria-hidden />
                </IconButton>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
      {single ? null : dockSlots}
      <label htmlFor={id} className="sr-only">
        Message
      </label>
      {single ? (
        <Input
          id={id}
          variant="bare"
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          placeholder={placeholder}
          // P4b-2: line height --sf-prompt-input-leading (SuprWorks 1.5, the dock's 21 px), else text-sm's own
          className="text-fg placeholder:text-fg-subtle h-10 min-w-0 flex-1 text-sm leading-[var(--sf-prompt-input-leading,calc(1.25/0.875))] outline-none"
        />
      ) : (
        <textarea
          id={id}
          ref={areaRef}
          rows={1}
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value)
            grow()
          }}
          onKeyDown={onKey}
          placeholder={placeholder}
          className="text-fg placeholder:text-fg-subtle max-h-[200px] min-h-10 w-full resize-none bg-transparent px-2 py-1.5 text-sm outline-none"
        />
      )}
      <input
        ref={fileRef}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          const list = e.target.files ? Array.from(e.target.files) : []
          setFiles((fs) => [...fs, ...list])
          e.target.value = ""
        }}
      />
      {actions ? (
        actions
      ) : (
        <div
          className={cn(
            "flex items-center justify-between gap-2",
            single && "shrink-0"
          )}
        >
          <IconButton
            label="Attach files"
            size="sm"
            onClick={() => fileRef.current?.click()}
            className="text-fg-muted hover:text-fg"
          >
            <Paperclip aria-hidden />
          </IconButton>
          {busy && onStop ? (
            <IconButton
              label="Stop generating"
              size="sm"
              shape="pill"
              onClick={onStop}
              className="bg-fg text-bg hover:bg-fg"
            >
              <Square aria-hidden className="fill-current" />
            </IconButton>
          ) : (
            <IconButton
              label="Send"
              type="submit"
              variant="primary"
              size="sm"
              shape="pill"
              disabled={!text.trim() || blocked}
            >
              <ArrowUp aria-hidden />
            </IconButton>
          )}
        </div>
      )}
    </form>
  )

  if (!contextChip && !suggestions && !hint && !wrapSurface) return surface
  return (
    <div data-slot="prompt-composer" className={containerClassName}>
      {contextChip ? (
        <div
          data-slot="prompt-context"
          className="mb-2 flex items-center justify-center gap-2"
        >
          {contextChip}
        </div>
      ) : null}
      {suggestions ? (
        <div
          data-slot="prompt-suggestions"
          className="mb-3 flex flex-wrap justify-center gap-2"
        >
          {suggestions}
        </div>
      ) : null}
      {wrapSurface ? wrapSurface(surface) : surface}
      {hint ? (
        <div
          data-slot="prompt-hint"
          className="text-fg-subtle mt-2 text-center text-[11px]"
        >
          {hint}
        </div>
      ) : null}
    </div>
  )
}

export interface PromptContextChipProps extends ComponentProps<"span"> {
  /** Rendered after the chip, outside it (the "Demo" marker of a demo adapter: a `Badge`). */
  badge?: ReactNode
}

/**
 * The context chip for `PromptComposer`'s `contextChip` slot (aio2 `PromptContextChip`): a brand dot and the text
 * ("Home · all modules · Manual mode"), all from props. Pair it with `badge` for the "Demo" marker.
 */
export function PromptContextChip({
  badge,
  className,
  children,
  ...props
}: PromptContextChipProps) {
  const chip = (
    <span
      data-slot="prompt-context-chip"
      className={cn(
        "bg-surface/80 text-fg-muted inline-flex h-6 items-center gap-2 rounded-full px-2.5 text-[11px] backdrop-blur",
        className
      )}
      {...props}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
      {children}
    </span>
  )
  return badge ? (
    <>
      {chip}
      {badge}
    </>
  ) : (
    chip
  )
}

export interface PromptFileChipProps extends Omit<
  ComponentProps<"span">,
  "children"
> {
  /** The attached file's name. */
  name: ReactNode
  onRemove: () => void
  /** Accessible name of the remove button. */
  removeLabel: string
}

/** The attached-file chip for `PromptComposer`'s `fileChip` slot (aio2 `PromptFileChip`): the name and a remove button. */
export function PromptFileChip({
  name,
  onRemove,
  removeLabel,
  className,
  ...props
}: PromptFileChipProps) {
  return (
    <span
      data-slot="prompt-file-chip"
      className={cn(
        "bg-accent-soft text-accent-text inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-xs",
        className
      )}
      {...props}
    >
      {name}
      <Button
        variant="ghost"
        aria-label={removeLabel}
        onClick={onRemove}
        className="hover:text-fg h-auto rounded-none px-0 text-current hover:bg-transparent"
      >
        <X aria-hidden className="size-3" />
      </Button>
    </span>
  )
}

/** The Stop control of the context row (aio2 `PromptStopButton`): an `inverse` `xs` Button; the label is the children. */
export function PromptStopButton(
  props: Omit<ComponentProps<typeof Button>, "variant" | "size">
) {
  return (
    <Button data-slot="prompt-stop" variant="inverse" size="xs" {...props} />
  )
}

export type { ChatRole } from "./chat-context"

export interface ChatMessageProps {
  role: ChatRole
  /** Rendered as React children only: plain strings are escaped by React; never injected as HTML. */
  children: ReactNode
  streaming?: boolean
  name?: string
  className?: string
}

/** One chat turn. Text renders as React children (untrusted content is never set as HTML). */
export function ChatMessage({
  role,
  children,
  streaming,
  name,
  className,
}: ChatMessageProps) {
  const user = role === "user"
  const who = name ?? defaultSpeaker(role)
  const transcript = useContext(TranscriptCtx)
  const row = useContext(RowCtx)
  const bodyRef = useRef<HTMLDivElement>(null)
  const wasStreaming = useRef<boolean | undefined>(undefined)
  // Standalone (no ChatTranscript): the message announces its own completion through the polite live region it renders
  // (WCAG 4.1.3). Inside a transcript the transcript's announcer speaks instead, so there is never a second one.
  const [said, setSaid] = useState<{ n: number; text: string }>({
    n: 0,
    text: "",
  })
  useEffect(() => {
    const prev = wasStreaming.current
    wasStreaming.current = Boolean(streaming)
    if (transcript?.managed || user || streaming) return
    const text = `${who}: ${bodyRef.current?.textContent?.trim() ?? ""}`
    if (!transcript) {
      if (prev === true) setSaid((s) => ({ n: s.n + 1, text }))
      return
    }
    if (prev === true || (prev === undefined && transcript.ready.current))
      transcript.announce(text)
  }, [streaming, transcript, user, who])
  return (
    <>
      <article
        aria-label={who}
        aria-busy={streaming || undefined}
        aria-posinset={row ? row.index + 1 : undefined}
        aria-setsize={row ? row.count : undefined}
        data-streaming={streaming || undefined}
        className={cn("flex gap-3", user && "flex-row-reverse", className)}
      >
        {!user ? (
          <span
            aria-hidden
            className="bg-accent-soft text-accent-text mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full"
          >
            {role === "tool" ? (
              <Wrench className="size-3.5" />
            ) : (
              <Bot className="size-4" />
            )}
          </span>
        ) : null}
        <div
          ref={bodyRef}
          data-slot="chat-message-body"
          className={cn(
            "max-w-[80ch] text-sm leading-relaxed break-words whitespace-pre-wrap",
            user
              ? "rounded-surface bg-surface-3 text-fg rounded-tr-sm px-3.5 py-2"
              : "text-fg pt-1"
          )}
        >
          {children}
          {streaming ? (
            <span
              aria-hidden
              className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-accent"
            />
          ) : null}
        </div>
      </article>
      {!transcript && !user ? (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="chat-message-announcer"
          className="sr-only"
        >
          {said.text ? <p key={said.n}>{said.text}</p> : null}
        </div>
      ) : null}
    </>
  )
}

const statusIcon = {
  running: <Loader2 aria-hidden className="size-3.5 animate-spin" />,
  done: <Check aria-hidden className="size-3.5" />,
  error: <CircleAlert aria-hidden className="size-3.5" />,
  pending: <span aria-hidden className="bg-fg-subtle size-2 rounded-full" />,
} as const

const statusText = {
  running: "Running",
  done: "Done",
  error: "Failed",
  pending: "Waiting",
} as const
const statusTone: Record<"running" | "done" | "error", BadgeTone> = {
  running: "info",
  done: "success",
  error: "danger",
}

/** Structured tool result: tool name, status (library Badge, icon + text) and a summary; details via native <details>. */
export function ToolResultCard({
  tool,
  status,
  summary,
  children,
  className,
}: {
  tool: string
  status: "running" | "done" | "error"
  summary: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "rounded-surface bg-surface-2 border border-border text-sm",
        className
      )}
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <Wrench aria-hidden className="text-fg-muted size-3.5" />
        <span className="text-fg font-mono text-xs">{tool}</span>
        <Badge tone={statusTone[status]} className="ml-auto">
          {statusIcon[status]}
          {statusText[status]}
        </Badge>
      </div>
      <div className="text-fg-muted border-t border-border px-3 py-2">
        {summary}
      </div>
      {children ? (
        <details className="border-t border-border px-3 py-2">
          <summary className="text-fg-muted hover:text-fg cursor-pointer text-xs">
            Details
          </summary>
          <div className="pt-2">{children}</div>
        </details>
      ) : null}
    </div>
  )
}

export interface AgentStep {
  label: string
  status: "pending" | "running" | "done" | "error"
}

/** Agent execution card: ordered steps with live status (aria-live). */
export function AgentRunCard({
  title,
  steps,
  material = "solid",
  className,
}: {
  title: string
  steps: AgentStep[]
  material?: Material
  className?: string
}) {
  const done = steps.filter((s) => s.status === "done").length
  return (
    <section
      aria-label={title}
      className={cn(
        materialClass(material),
        "rounded-surface shadow-1 border border-[var(--sf-mat-border,var(--sf-border))] p-4",
        className
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-fg text-sm font-semibold">{title}</h3>
        <span className="text-fg-muted text-xs tabular-nums" aria-live="polite">
          {done}/{steps.length} steps
        </span>
      </header>
      <ol className="flex flex-col gap-2">
        {steps.map((s, i) => (
          <li
            key={`${s.label}-${i}`}
            className="flex items-center gap-2.5 text-sm"
          >
            <span
              className={cn(
                "inline-flex size-5 items-center justify-center rounded-full",
                s.status === "done" && "bg-success-soft text-success-text",
                s.status === "running" && "bg-info-soft text-info-text",
                s.status === "error" && "bg-danger-soft text-danger-text",
                s.status === "pending" && "bg-surface-2"
              )}
            >
              {statusIcon[s.status]}
            </span>
            <span
              className={cn(
                s.status === "pending" ? "text-fg-subtle" : "text-fg"
              )}
            >
              {s.label}
            </span>
            <span className="sr-only">({statusText[s.status]})</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Human approval control for an agent action (library Buttons). */
export function ApprovalBar({
  title,
  description,
  onApprove,
  onReject,
  className,
}: {
  title: string
  description?: ReactNode
  onApprove: () => void
  onReject: () => void
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={`Approval: ${title}`}
      className={cn(
        "rounded-surface bg-warning-soft flex flex-wrap items-center gap-3 border border-warning px-4 py-3",
        className
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-fg text-sm font-semibold">{title}</p>
        {description ? (
          <p className="text-fg-muted text-sm">{description}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onReject}
          className="bg-surface"
        >
          Reject
        </Button>
        <Button variant="primary" size="sm" onClick={onApprove}>
          Approve
        </Button>
      </div>
    </div>
  )
}

/**
 * Floating toolbar (fixed, bottom centre by default) on Base UI Toolbar: one tab stop, Arrow keys move between
 * `ToolbarButton`s (roving focus, Home/End), glass-capable through the material recipe.
 */
export function FloatingToolbar({
  children,
  material = "floating",
  label = "Toolbar",
  className,
}: {
  children: ReactNode
  material?: Material
  label?: string
  className?: string
}) {
  return (
    <Toolbar.Root
      aria-label={label}
      className={cn(
        materialClass(material),
        "z-sticky rounded-pill shadow-overlay fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1 border border-[var(--sf-mat-border,var(--sf-border))] p-1.5",
        className
      )}
    >
      {children}
    </Toolbar.Root>
  )
}

/** A toolbar item: the library IconButton as a Base UI Toolbar.Button (takes part in the roving focus). */
export function ToolbarButton({ ref, ...props }: IconButtonProps) {
  return <Toolbar.Button ref={ref} render={<IconButton {...props} />} />
}

/** Visual + semantic separator between toolbar groups. */
export function ToolbarSeparator({
  className,
  ...props
}: Omit<ComponentProps<typeof Toolbar.Separator>, "className"> & {
  className?: string
}) {
  return (
    <Toolbar.Separator
      className={cn("mx-1 h-5 w-px bg-border", className)}
      {...props}
    />
  )
}
