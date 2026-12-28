"use client"

import { useEffect, useMemo, useRef } from "react"

import { cn } from "../lib/cn"

export interface LogViewProps {
  /** The log as it was written; colour codes and control characters are taken out. */
  text: string
  /** The accessible name of the block. */
  label: string
  /** Keeps the end in view while text is added, until the reader scrolls up. Default false. */
  follow?: boolean
  /** Shown while there is no text. */
  emptyText?: string
  className?: string
}

const ESC = "\\u001b"
const BEL = "\\u0007"
/** Terminal sequences: OSC (titles, links) up to BEL or ESC \, CSI (colours, cursor), and the two-character ones. */
const ANSI = new RegExp(
  `${ESC}\\][^${BEL}${ESC}]*(?:${BEL}|${ESC}\\\\)|${ESC}\\[[0-?]*[ -/]*[@-~]|${ESC}[@-Z\\\\-_]`,
  "g"
)
/** Every other control character (C0, DEL, C1) except tab and newline. */
const CONTROL = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f\\u007f-\\u009f]", "g")
/** How far from the end still counts as "at the end", in pixels: about one line. */
const NEAR_END = 24

/** The text a log shows: line ends as newlines, without terminal codes or control characters. */
export function plainLogText(text: string): string {
  return text.replace(ANSI, "").replace(/\r\n?/g, "\n").replace(CONTROL, "")
}

/**
 * LogView: a program's output in a fixed-width block that scrolls both ways. Text only: nothing in the log becomes
 * markup or a link.
 */
export function LogView({
  text,
  label,
  follow = false,
  emptyText = "Nothing yet.",
  className,
}: LogViewProps) {
  const box = useRef<HTMLDivElement>(null)
  const atEnd = useRef(true)
  const shown = useMemo(() => plainLogText(text), [text])

  useEffect(() => {
    const el = box.current
    if (el && follow && atEnd.current) el.scrollTop = el.scrollHeight
  }, [follow, shown])

  return (
    <div
      ref={box}
      role="log"
      aria-label={label}
      tabIndex={0}
      data-slot="log-view"
      onScroll={(e) => {
        const el = e.currentTarget
        atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_END
      }}
      className={cn(
        "rounded-control bg-surface-2 text-fg max-h-[60dvh] min-h-24 overflow-auto border border-border p-3",
        "font-mono text-xs leading-5 whitespace-pre",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
    >
      {shown || <span className="text-fg-muted">{emptyText}</span>}
    </div>
  )
}
