/**
 * `RichTextView` 1.0.0 (plan `apps/solonomous-suprworks/blueprints/2026-12-14-rich-report-and-fun-attendance`, piece
 * R2, decisions RR-13 and RR-17; the contract is the plan's "Appendix 2: the kit contracts").
 *
 * A formatted text drawn from its document as React elements. Never HTML: no HTML is parsed or injected, and text is
 * always a React text node. It imports nothing from the editor, so a screen that only reads loads no editor code
 * (`__tests__/rich-text-view.test.tsx` proves the module's source). No "use client": it has no hook and no state, so
 * a server component renders it.
 *
 * It takes any JSON value and never throws on one: a node of a type it does not know draws its children (or nothing),
 * a mark it does not know is ignored, a link that is not http, https or mailto is drawn as its text, and an image is
 * drawn only from the address `imageSrc` gives for its id, never from an address in the document.
 */
import { Fragment, type ReactNode } from "react"

import { cn } from "../lib/cn"

/** A node of a document, loosely: the kit draws the types it knows and is safe with the rest. */
export interface RichTextNode {
  type: string
  attrs?: Record<string, unknown>
  content?: RichTextNode[]
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  text?: string
}
/** A document: the editor's JSON (Tiptap 3, ProseMirror). */
export interface RichTextValue {
  type: "doc"
  content?: RichTextNode[]
}

export interface RichTextViewProps {
  /** The document; null, undefined or empty draws nothing. */
  value: RichTextValue | null | undefined
  /** The address of an image by its id; without it, or when it gives nothing, the image is not drawn. */
  imageSrc?: (imageId: string) => string | null | undefined
  /** A heading of level n is drawn as h(n + headingOffset), never past h6. Default 2. */
  headingOffset?: number
  className?: string
  /** Names the view (`role="group"`) when given. */
  "aria-label"?: string
}

/** A link the view draws as a link: http, https or mailto at the very start, in any letter case. */
const SAFE_LINK = /^(?:https?:\/\/|mailto:)/i
/** Deeper than this the view stops drawing: a hostile document cannot exhaust the stack. */
const MAX_DEPTH = 64

/*
 * The look: semantic tokens and the kit's text sizes only. A heading's size follows its level in the document, not the
 * element it is drawn as, so a report read two levels down looks as it was written.
 */
const ROOT =
  "text-sm leading-relaxed text-fg [overflow-wrap:anywhere] space-y-2"
const HEADING_SIZE: Record<number, string> = {
  1: "text-lg",
  2: "text-base",
}
const HEADING = "font-semibold leading-snug text-fg"
const LIST_ITEM_GAP = "space-y-1"
const BLOCKQUOTE = "border-s-2 border-border-strong ps-3 text-fg-muted"
const PRE =
  "overflow-x-auto rounded-control bg-surface-2 p-3 font-mono text-xs leading-normal"
const INLINE_CODE = "rounded-control bg-surface-2 px-1 font-mono text-[0.9em]"
const LINK = "text-accent-text underline underline-offset-2"
const IMAGE = "block h-auto max-w-full rounded-control"

type Context = {
  imageSrc: RichTextViewProps["imageSrc"]
  headingOffset: number
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v)

/** The children of a node, as a list; anything that is not an array has none. */
const childrenOf = (node: Record<string, unknown>): unknown[] =>
  Array.isArray(node.content) ? node.content : []

const attrsOf = (node: Record<string, unknown>): Record<string, unknown> =>
  isRecord(node.attrs) ? node.attrs : {}

function headingTag(level: unknown, offset: number) {
  const n =
    typeof level === "number" && Number.isInteger(level) && level >= 1
      ? level
      : 1
  const drawn = Math.min(6, Math.max(1, n + offset))
  return { tag: `h${drawn}` as "h1", level: n }
}

/** The marks of a text, the link (when safe) outermost, then the others in their order; unknown marks are ignored. */
function withMarks(text: string, marks: unknown, key: number): ReactNode {
  const list = Array.isArray(marks) ? marks.filter(isRecord) : []
  let out: ReactNode = text
  for (let i = list.length - 1; i >= 0; i--) {
    const mark = list[i]!
    switch (mark.type) {
      case "bold":
        out = <strong className="font-semibold">{out}</strong>
        break
      case "italic":
        out = <em>{out}</em>
        break
      case "underline":
        out = <u>{out}</u>
        break
      case "strike":
        out = <s>{out}</s>
        break
      case "code":
        out = <code className={INLINE_CODE}>{out}</code>
        break
      default:
        break
    }
  }
  const link = list.find((m) => m.type === "link")
  const href = link ? attrsOf(link).href : undefined
  if (typeof href === "string" && SAFE_LINK.test(href))
    out = (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className={LINK}
      >
        {out}
      </a>
    )
  return <Fragment key={key}>{out}</Fragment>
}

function drawAll(nodes: unknown[], ctx: Context, depth: number): ReactNode[] {
  const out: ReactNode[] = []
  nodes.forEach((node, i) => {
    const drawn = draw(node, ctx, depth, i)
    if (drawn !== null) out.push(drawn)
  })
  return out
}

function draw(
  node: unknown,
  ctx: Context,
  depth: number,
  key: number
): ReactNode {
  if (!isRecord(node) || depth > MAX_DEPTH) return null
  const inner = () => drawAll(childrenOf(node), ctx, depth + 1)
  switch (node.type) {
    case "text":
      return typeof node.text === "string" && node.text !== ""
        ? withMarks(node.text, node.marks, key)
        : null
    case "hardBreak":
      return <br key={key} />
    case "paragraph": {
      const children = inner()
      return <p key={key}>{children.length > 0 ? children : <br />}</p>
    }
    case "heading": {
      const { tag: Tag, level } = headingTag(
        attrsOf(node).level,
        ctx.headingOffset
      )
      return (
        <Tag
          key={key}
          className={cn(HEADING, HEADING_SIZE[level] ?? "text-sm")}
        >
          {inner()}
        </Tag>
      )
    }
    case "bulletList":
      return (
        <ul key={key} className={cn("list-disc ps-6", LIST_ITEM_GAP)}>
          {inner()}
        </ul>
      )
    case "orderedList":
      return (
        <ol key={key} className={cn("list-decimal ps-6", LIST_ITEM_GAP)}>
          {inner()}
        </ol>
      )
    case "listItem":
      return (
        <li key={key} className="space-y-1 ps-1">
          {inner()}
        </li>
      )
    case "blockquote":
      return (
        <blockquote key={key} className={cn(BLOCKQUOTE, "space-y-2")}>
          {inner()}
        </blockquote>
      )
    case "codeBlock": {
      // A code block holds plain text: its marks are not drawn (the stored form has none).
      const text = childrenOf(node)
        .map((c) => (isRecord(c) && typeof c.text === "string" ? c.text : ""))
        .join("")
      return (
        <pre key={key} className={PRE}>
          <code>{text}</code>
        </pre>
      )
    }
    case "horizontalRule":
      return <hr key={key} className="border-border" />
    case "image": {
      const { imageId, alt } = attrsOf(node)
      if (typeof imageId !== "string" || !ctx.imageSrc) return null
      const src = ctx.imageSrc(imageId)
      if (typeof src !== "string" || src === "") return null
      return (
        // eslint-disable-next-line @next/next/no-img-element -- the kit is framework-free; the address is the caller's own route
        <img
          key={key}
          src={src}
          alt={typeof alt === "string" ? alt : ""}
          loading="lazy"
          decoding="async"
          className={IMAGE}
        />
      )
    }
    default: {
      // A node it does not know: its children, or nothing.
      const children = inner()
      return children.length > 0 ? (
        <Fragment key={key}>{children}</Fragment>
      ) : null
    }
  }
}

export function RichTextView({
  value,
  imageSrc,
  headingOffset = 2,
  className,
  "aria-label": ariaLabel,
}: RichTextViewProps): ReactNode {
  if (!isRecord(value) || !Array.isArray(value.content)) return null
  if (value.content.length === 0) return null
  const offset = Number.isFinite(headingOffset) ? Math.trunc(headingOffset) : 2
  return (
    <div
      data-slot="rich-text-view"
      {...(ariaLabel ? { role: "group", "aria-label": ariaLabel } : {})}
      className={cn(ROOT, className)}
    >
      {drawAll(value.content, { imageSrc, headingOffset: offset }, 1)}
    </div>
  )
}
