"use client"

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"

import { Button } from "../components/button"
import { cn } from "../lib/cn"
import { normalizeRule } from "../lib/field-rules"
import { RuleTextarea } from "./rule-input"

export interface ThreadMessage {
  id: string
  author: "me" | "them" | "system"
  authorName?: ReactNode
  body: ReactNode
  /** ISO 8601 time. */
  time: string
}

export interface MessageThreadProps {
  messages: ThreadMessage[]
  onSend?: (text: string) => void | Promise<void>
  composerDisabled?: boolean
  /** Shown instead of the composer when it is disabled, such as "This conversation is closed". */
  disabledReason?: ReactNode
  header?: ReactNode
  /** IANA time zone for message times (for example "Asia/Kolkata"). Needed for server rendering, so the server and the browser print the same text. */
  timeZone?: string
  "aria-label"?: string
  className?: string
}

function formatTime(iso: string, timeZone?: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  try {
    return new Intl.DateTimeFormat("en-IN", { timeStyle: "short", dateStyle: "medium", timeZone }).format(d)
  } catch {
    return iso
  }
}

/** A conversation: the messages (a polite live log) and a composer. Enter sends, Shift+Enter adds a line. */
export function MessageThread({
  messages,
  onSend,
  composerDisabled = false,
  disabledReason,
  header,
  timeZone,
  "aria-label": ariaLabel = "Messages",
  className,
}: MessageThreadProps) {
  const [text, setText] = useState("")
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const boxRef = useRef<HTMLTextAreaElement>(null)

  async function send() {
    if (!text.trim() || pending || !onSend) return
    setPending(true)
    setFailed(false)
    try {
      // The text goes through the notes rule's submit step (untouched, ICPR), not a trim.
      await onSend(normalizeRule("notes", text))
      setText("")
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
      boxRef.current?.focus()
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void send()
    }
  }

  return (
    <div data-slot="message-thread" className={cn("flex min-h-0 w-full flex-col gap-3", className)}>
      {header ? <div className="border-border border-b pb-3">{header}</div> : null}
      <ol
        aria-label={ariaLabel}
        aria-live="polite"
        aria-relevant="additions"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
      >
        {messages.map((m) =>
          m.author === "system" ? (
            <li key={m.id} data-author="system" className="text-fg-muted text-center text-xs">
              {m.body}
            </li>
          ) : (
            <li
              key={m.id}
              data-author={m.author}
              className={cn("flex flex-col gap-1", m.author === "me" ? "items-end" : "items-start")}
            >
              <div
                className={cn(
                  "rounded-surface max-w-[80%] px-3 py-2 text-sm",
                  m.author === "me" ? "bg-fill text-on-fill" : "bg-surface-2 text-fg"
                )}
              >
                {m.authorName ? (
                  <p className="text-xs font-medium opacity-80">{m.authorName}</p>
                ) : null}
                <div className="break-words whitespace-pre-wrap">{m.body}</div>
              </div>
              <time dateTime={m.time} className="text-fg-muted text-xs">
                {formatTime(m.time, timeZone)}
              </time>
            </li>
          )
        )}
      </ol>
      {composerDisabled ? (
        <p role="note" className="text-fg-muted border-border rounded-control border border-dashed p-3 text-center text-sm">
          {disabledReason ?? "Replies are turned off"}
        </p>
      ) : !onSend ? null : (
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void send()
          }}
        >
          <div className="min-w-0 flex-1">
            <RuleTextarea
              rule="notes"
              value={text}
              onValueChange={setText}
              onKeyDown={onKeyDown}
              ref={boxRef}
              aria-label="Write a message"
              rows={2}
              readOnly={pending}
            />
          </div>
          <Button type="submit" loading={pending} disabled={!text.trim()}>
            Send
          </Button>
        </form>
      )}
      {failed ? (
        <p role="alert" className="text-danger-text text-sm">
          Message not sent. Try again.
        </p>
      ) : null}
    </div>
  )
}
