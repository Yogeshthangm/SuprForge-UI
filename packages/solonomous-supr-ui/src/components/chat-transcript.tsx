"use client"
import {
  defaultRangeExtractor,
  useVirtualizer,
  type Range,
} from "@tanstack/react-virtual"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react"

import { cn } from "../lib/cn"
import {
  RowCtx,
  TranscriptCtx,
  defaultSpeaker,
  type ChatRole,
  type TranscriptContext,
} from "./chat-context"

/**
 * The polite live region. It owns its own state, so an announcement re-renders only this node — never the transcript
 * or its messages (an announcement during a stream must not cost a transcript render).
 */
function Announcer({
  handleRef,
}: {
  handleRef: RefObject<((text: string) => void) | null>
}) {
  const [said, setSaid] = useState<{ n: number; text: string }>({
    n: 0,
    text: "",
  })
  useLayoutEffect(() => {
    handleRef.current = (text: string) => setSaid((s) => ({ n: s.n + 1, text }))
    return () => {
      handleRef.current = null
    }
  }, [handleRef])
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-slot="chat-announcer"
      className="sr-only"
    >
      {said.text ? <p key={said.n}>{said.text}</p> : null}
    </div>
  )
}

/** What a windowed transcript must know about one message to announce it (it never reads hidden rows). */
export interface ChatTranscriptMessageInfo {
  role: ChatRole
  /** True while the message is still being generated; its completion (true -> false) is announced once. */
  streaming?: boolean
  /** Speaker name used in the announcement (defaults: You / Assistant / Tool). Use the same name as the ChatMessage. */
  name?: string
}

type LogAttributes = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "role" | "aria-live" | "aria-label"
>

interface ChatTranscriptCommonProps extends LogAttributes {
  /** Accessible name of the conversation log. */
  label?: string
  className?: string
  /** The `role="log"` element (in windowed mode it is also the scroll container). */
  ref?: Ref<HTMLDivElement>
  /**
   * Identity of the conversation shown. Change it when another conversation replaces the messages in the same
   * transcript: the messages of the new conversation are not announced (only messages that complete or arrive later
   * are). Windowed mode also drops measured sizes and jumps to the newest message.
   */
  conversationKey?: string | number
}

/** Every message rendered as children (short conversations; the whole transcript stays in the DOM). */
export interface ChatTranscriptStaticProps extends ChatTranscriptCommonProps {
  children: ReactNode
  messages?: undefined
}

/**
 * Windowed mode (1,000+ messages): only the rows near the viewport are in the DOM. The log element is the scroll
 * container, so give it a height through `className` (e.g. `h-[56vh]`); vertical spacing comes from `gap` and the rows.
 */
export interface ChatTranscriptWindowedProps<
  T,
> extends ChatTranscriptCommonProps {
  /** The whole conversation, oldest first. Keep completed message objects stable (memoised rows stay untouched). */
  messages: readonly T[]
  /** Stable, unique key of a message (e.g. its id). */
  getMessageKey: (message: T, index: number) => string
  /** Role, streaming state and speaker name, used for completion announcements. */
  getMessageInfo: (message: T, index: number) => ChatTranscriptMessageInfo
  /** Renders one message, normally a `ChatMessage` (memoise completed rows). Called only for rendered rows. */
  renderMessage: (message: T, index: number) => ReactNode
  /**
   * Plain text read by the announcer when a message completes (without the speaker; the transcript prefixes it).
   * Default: the rendered row's text, or "new message" if the row is outside the window.
   */
  getAnnouncement?: (message: T, index: number) => string
  /** Estimated row height in px before a row is measured (default 96). */
  estimateMessageHeight?: number | ((message: T, index: number) => number)
  /** Rows rendered beyond each edge of the viewport (default 6). */
  overscan?: number
  /**
   * Conversations up to this many messages render every row (all navigable in browse mode); longer ones window
   * (default 50). The log reports the current state as `data-windowed="true" | "false"`.
   */
  windowThreshold?: number
  /**
   * Default true: keep the newest message in view while the user is at the end (new messages, a streaming message
   * growing), and jump to the end when the user sends a message (a `user` message is appended), wherever they were.
   */
  followOutput?: boolean
  /** Space between rows in px (default 16, as the static transcript's `gap-4`). */
  gap?: number
  children?: undefined
}

export type ChatTranscriptProps<T = unknown> =
  ChatTranscriptStaticProps | ChatTranscriptWindowedProps<T>

/**
 * Conversation container (CL-M4). The transcript is `role="log"` (a navigable, named region) with `aria-live="off"`,
 * so streaming tokens are NOT read one by one; a separate polite live region announces each assistant/tool message
 * ONCE, when it completes (streaming true -> false, or a finished message appended later). Messages present at mount
 * are not announced. User messages are not announced (the user just typed them).
 *
 * Two modes: `children` (every ChatMessage in the DOM) or windowed (`messages` + `getMessageKey` + `getMessageInfo` +
 * `renderMessage`): rows are virtualized with dynamic heights, the view starts at and follows the end, and
 * announcements come from the data, so rows that scroll in and out are never announced.
 */
export function ChatTranscript<T>(props: ChatTranscriptProps<T>) {
  if (props.messages !== undefined) return <WindowedTranscript {...props} />
  return <StaticTranscript {...props} />
}

function StaticTranscript({
  label = "Conversation",
  children,
  className,
  conversationKey,
  ...rest
}: ChatTranscriptStaticProps) {
  const announcer = useRef<((text: string) => void) | null>(null)
  // `ready` is false while a commit mounts the messages present at mount or of a newly shown conversation: those are
  // not announced. Layout effects run before every passive effect of the commit, so the ChatMessage effects of the
  // new conversation see `false`; the passive effect below (after theirs) sets it back.
  const ready = useRef(false)
  const shownConversation = useRef(conversationKey)
  useLayoutEffect(() => {
    if (shownConversation.current === conversationKey) return
    shownConversation.current = conversationKey
    ready.current = false
    announcer.current?.("") // the last announcement belonged to the previous conversation
  }, [conversationKey])
  useEffect(() => {
    ready.current = true
  }, [conversationKey])
  // Stable context value: a transcript re-render must not re-render every ChatMessage consumer.
  const ctx = useMemo<TranscriptContext>(
    () => ({
      announce: (text) => announcer.current?.(text),
      ready,
      managed: false,
    }),
    []
  )
  return (
    <TranscriptCtx.Provider value={ctx}>
      <div
        {...rest}
        role="log"
        aria-label={label}
        aria-live="off"
        className={cn("flex flex-col gap-4", className)}
      >
        {children}
      </div>
      <Announcer handleRef={announcer} />
    </TranscriptCtx.Provider>
  )
}

const renderAll = (r: Range) => Array.from({ length: r.count }, (_, i) => i)
const KEY_SEP = "␟"

/** One positioned row: measured by the virtualizer, which writes its `top` directly (no React render on scroll). */
function TranscriptRow({
  index,
  rowKey,
  count,
  measure,
  children,
}: {
  index: number
  rowKey: string
  count: number
  measure: (node: HTMLDivElement | null) => void
  children: ReactNode
}) {
  const pos = useMemo(() => ({ index, count }), [index, count])
  return (
    <div
      data-index={index}
      data-row-key={rowKey}
      ref={measure}
      className="absolute top-0 left-0 w-full"
    >
      <RowCtx.Provider value={pos}>{children}</RowCtx.Provider>
    </div>
  )
}

function WindowedTranscript<T>({
  label = "Conversation",
  className,
  ref,
  messages,
  getMessageKey,
  getMessageInfo,
  renderMessage,
  getAnnouncement,
  conversationKey,
  estimateMessageHeight = 96,
  overscan = 6,
  windowThreshold = 50,
  followOutput = true,
  gap = 16,
  onFocusCapture,
  onBlurCapture,
  ...rest
}: ChatTranscriptWindowedProps<T>) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const setScrollRef = useCallback(
    (node: HTMLDivElement | null) => {
      scrollRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )
  const count = messages.length
  const conv = conversationKey === undefined ? "" : String(conversationKey)
  const windowed = count > windowThreshold
  // The row that holds focus stays rendered (focus is never lost to <body> because its row scrolled away). It is kept by
  // its message key, with the last known index as a hint, so messages added above it do not move what is kept.
  const focused = useRef<{ key: string; index: number } | null>(null)

  // Keys are scoped by conversation, so a size measured in one conversation is never reused in another.
  const getItemKey = useCallback(
    (i: number) => `${conv}${KEY_SEP}${getMessageKey(messages[i]!, i)}`,
    [conv, messages, getMessageKey]
  )
  const estimateSize = useCallback(
    (i: number) =>
      typeof estimateMessageHeight === "function"
        ? estimateMessageHeight(messages[i]!, i)
        : estimateMessageHeight,
    [messages, estimateMessageHeight]
  )
  const rangeExtractor = useCallback(
    (r: Range) => {
      const base = windowed ? defaultRangeExtractor(r) : renderAll(r)
      const f = focused.current
      if (f === null) return base
      let at = -1
      if (f.index < r.count && getItemKey(f.index) === f.key) at = f.index
      else
        for (let i = 0; i < r.count; i++)
          if (getItemKey(i) === f.key) {
            at = i
            break
          }
      if (at === -1) return base
      f.index = at
      if (base.includes(at)) return base
      return [...base, at].sort((a, b) => a - b)
    },
    [windowed, getItemKey]
  )

  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count,
    getScrollElement: () => scrollRef.current,
    estimateSize,
    getItemKey,
    rangeExtractor,
    overscan,
    gap,
    // Chat anchoring (virtual-core): while at the end, growth of the streaming row and appended messages keep the
    // end in view; away from the end, the row being read stays put when rows above are measured.
    anchorTo: followOutput ? "end" : "start",
    followOnAppend: followOutput,
    scrollEndThreshold: 80,
    // Scroll-only updates write row positions to the DOM; React renders only when the rendered range changes.
    directDomUpdates: true,
    directDomUpdatesMode: "position",
  })

  // Start at the newest message, and jump there again when another conversation is shown.
  useLayoutEffect(() => {
    if (virtualizer.options.count > 0) virtualizer.scrollToEnd()
  }, [conv, virtualizer])

  // The user just sent a message: jump to the end wherever they were reading (the reply then follows from the end).
  const lastKey = count > 0 ? getItemKey(count - 1) : null
  const lastIsUser =
    count > 0 && getMessageInfo(messages[count - 1]!, count - 1).role === "user"
  const shownLastKey = useRef(lastKey)
  useLayoutEffect(() => {
    const prev = shownLastKey.current
    shownLastKey.current = lastKey
    if (
      followOutput &&
      prev !== null &&
      lastKey !== null &&
      lastKey !== prev &&
      lastIsUser
    )
      virtualizer.scrollToEnd()
  }, [lastKey, lastIsUser, followOutput, virtualizer])

  // Completion announcements from the data (never from row mounts, which follow scrolling).
  const announcer = useRef<((text: string) => void) | null>(null)
  const seen = useRef<{
    conv: string
    streaming: Set<string>
    lastKey: string | null
  } | null>(null)
  useEffect(() => {
    const keys = messages.map((m, i) => getMessageKey(m, i))
    const infos = messages.map((m, i) => getMessageInfo(m, i))
    const streaming = new Set<string>()
    infos.forEach((info, i) => {
      if (info.streaming) streaming.add(keys[i]!)
    })
    const prev = seen.current
    seen.current = { conv, streaming, lastKey: keys.at(-1) ?? null }
    if (!prev) return // mount: existing messages are not announced
    const lastIndex =
      prev.lastKey === null ? -1 : keys.lastIndexOf(prev.lastKey)
    if (prev.conv !== conv || (prev.lastKey !== null && lastIndex === -1)) {
      // Another conversation (or the messages were replaced): nothing is announced, and the last announcement,
      // which belonged to the previous conversation, is cleared.
      announcer.current?.("")
      return
    }
    const texts: string[] = []
    for (let i = 0; i < infos.length; i++) {
      const info = infos[i]!
      if (info.role === "user" || info.streaming) continue
      if (!prev.streaming.has(keys[i]!) && i <= lastIndex) continue // neither finished now nor appended
      const who = info.name ?? defaultSpeaker(info.role)
      const body =
        getAnnouncement?.(messages[i]!, i) ??
        scrollRef.current
          ?.querySelector(`[data-index="${i}"] [data-slot="chat-message-body"]`)
          ?.textContent?.trim() ??
        "new message"
      texts.push(`${who}: ${body}`)
    }
    if (texts.length) announcer.current?.(texts.join(" "))
  }, [conv, messages, getMessageKey, getMessageInfo, getAnnouncement])

  const ready = useRef(true)
  const ctx = useMemo<TranscriptContext>(
    () => ({
      announce: (text) => announcer.current?.(text),
      ready,
      managed: true,
    }),
    []
  )

  return (
    <TranscriptCtx.Provider value={ctx}>
      <div
        tabIndex={0}
        {...rest}
        ref={setScrollRef}
        role="log"
        aria-label={label}
        aria-live="off"
        data-windowed={windowed ? "true" : "false"}
        onFocusCapture={(e: FocusEvent<HTMLDivElement>) => {
          const row = (e.target as HTMLElement).closest("[data-index]")
          focused.current =
            row && e.currentTarget.contains(row)
              ? {
                  key: row.getAttribute("data-row-key") ?? "",
                  index: Number(row.getAttribute("data-index")),
                }
              : null
          onFocusCapture?.(e)
        }}
        onBlurCapture={(e: FocusEvent<HTMLDivElement>) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            focused.current = null
          onBlurCapture?.(e)
        }}
        className={cn(
          "relative overflow-y-auto overscroll-contain outline-none [overflow-anchor:none] focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <div ref={virtualizer.containerRef} className="relative w-full">
          {virtualizer.getVirtualItems().map((item) => (
            <TranscriptRow
              key={item.key}
              index={item.index}
              rowKey={String(item.key)}
              count={count}
              measure={virtualizer.measureElement}
            >
              {renderMessage(messages[item.index]!, item.index)}
            </TranscriptRow>
          ))}
        </div>
      </div>
      <Announcer handleRef={announcer} />
    </TranscriptCtx.Provider>
  )
}
