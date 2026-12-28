"use client"

import {
  DndContext,
  useDraggable,
  type CollisionDetection,
  type DragStartEvent,
} from "@dnd-kit/core"
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import {
  addDays,
  monthOf,
  parseDateOnly,
  startOfWeek,
} from "../lib/date-only"
import type { BadgeTone } from "./badge"
import {
  QUIET_DND,
  useDragSensors,
  wasKept,
  type ChangeAnswer,
} from "./drag-shared"
import { TONE_SOLID, TONE_SURFACE } from "./tone-surface"
import { Tooltip } from "./tooltip"

/** A span of days, both ends included, `YYYY-MM-DD`. */
export interface TimelineOffBand {
  from: string
  to: string
  label?: string
}

export interface TimelineRow {
  id: string
  label: ReactNode
  /** Rows of one group are drawn together under its name, at the place of the group's first row. */
  group?: string
  /** Days the row does not work: holidays, downtime. */
  offBands?: TimelineOffBand[]
}

export interface TimelineBar {
  id: string
  rowId: string
  /** First day, `YYYY-MM-DD`. */
  start: string
  /** Last day, included. */
  end: string
  title: string
  tone?: BadgeTone
  /** 0 to 1. */
  progress?: number
  /** Drawn muted with a dashed edge; it is neither opened nor changed. */
  disabled?: boolean
}

/** An arrow between two bars: from the end of one to the start of the other, unless it says otherwise. */
export interface TimelineLink {
  fromId: string
  toId: string
  /** Where the arrow leaves the first bar. Default "end". */
  fromEdge?: TimelineEdge
  /** Where it points at the second bar. Default "start". */
  toEdge?: TimelineEdge
}
export type TimelineEdge = "start" | "end"

export interface TimelineChange {
  id: string
  rowId: string
  start: string
  end: string
}

export interface TimelineLabels {
  /** Describes every bar that can be changed. */
  instructions: string
  /** A bar's dates and progress (0 to 100, or undefined), after its title. */
  bar: (start: string, end: string, percent: number | undefined) => string
  /** Describes a bar that arrows from another's end to its start point to. */
  after: (titles: string[]) => string
  /** Describes a bar that other arrows point to. */
  linked: (titles: string[]) => string
  /** The name of an off band without a label of its own. */
  offBand: string
  /** Said while a bar is changed. */
  changed: (title: string, start: string, end: string) => string
  /** Said when `onBarChange` refused the change and the bar went back. */
  returned: (title: string) => string
}

export interface TimelineProps {
  rows: TimelineRow[]
  bars: TimelineBar[]
  links?: TimelineLink[]
  /** First and last day drawn, `YYYY-MM-DD`. */
  from: string
  to: string
  /** `day` (default) names every day; `week` names every week and draws the days narrower. */
  zoom?: "day" | "week"
  /** Pixels a day is wide. Default 40 for `day` and 14 for `week`; wider days leave short bars room for their title. */
  dayWidth?: number
  /** Today as `YYYY-MM-DD`: the company's day, which the browser does not know. */
  today: string
  onBarClick?: (bar: TimelineBar) => void
  /** Without it the bars are fixed. Answer `false`, or reject, to put the bar back. */
  onBarChange?: (change: TimelineChange) => ChangeAnswer
  /**
   * With it an arrow is drawn by dragging from the dot at a bar's end to another bar: to its start, or to its end when
   * let go on its last third. Pointer only: offer another way beside it. The arrow stands once `links` holds it.
   */
  onLinkAdd?: (link: Required<TimelineLink>) => void
  /** An arrow was clicked, to remove it for instance. Pointer only, as `onLinkAdd`. */
  onLinkClick?: (link: TimelineLink) => void
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: 0 | 1
  emptyText?: ReactNode
  /** BCP 47 locale for dates. Default `en-IN`. */
  locale?: string
  labels?: Partial<TimelineLabels>
  /** Default "Timeline". */
  "aria-label"?: string
  className?: string
}

const LABELS: TimelineLabels = {
  instructions:
    "Use the left and right arrow keys to move by a day. Hold Shift to change the last day.",
  bar: (start, end, percent) =>
    `${start} to ${end}${percent === undefined ? "" : `, ${percent}% done`}`,
  after: (titles) => `After ${titles.join(", ")}`,
  linked: (titles) => `Linked to ${titles.join(", ")}`,
  offBand: "Not working",
  changed: (title, start, end) => `${title}: ${start} to ${end}`,
  returned: (title) => `${title} could not be changed and went back.`,
}

const DAY_WIDTH = { day: 40, week: 14 } as const
/** Heights are fixed, so an arrow's ends are known without measuring the page. */
const LANE = 32
const ROW_PAD = 6
const GROUP = 32
/** The narrowest bar with room for an edge handle at both ends and something to hold between them. */
const EDGES_FROM = 28

const DAY_MS = 86_400_000
/** Whole days from `a` to `b`, counted in UTC so that no clock change is in between. */
function daysBetween(a: string, b: string): number {
  const utc = (day: string) => {
    const [y, m, d] = day.split("-").map(Number)
    return Date.UTC(y!, m! - 1, d!)
  }
  return Math.round((utc(b) - utc(a)) / DAY_MS)
}

interface Span {
  start: string
  end: string
}
type Part = "move" | "start" | "end"
/** What a drag takes hold of: a part of a bar, or the dot at an edge that an arrow is drawn from. */
type Held =
  | { barId: string; part: Part }
  | { barId: string; part: "link"; edge: TimelineEdge }
interface DrawnArrow {
  fromId: string
  fromEdge: TimelineEdge
  /** The pointer, on the time scale. */
  x: number
  y: number
  over: { id: string; edge: TimelineEdge } | null
}

/** A bar's dates after a change of `days`: never an end before its start, and always a day in the drawn range. */
function changed(
  span: Span,
  part: Part,
  days: number,
  from: string,
  to: string
): Span {
  if (part === "start") {
    const start = addDays(span.start, days)
    const most = span.end < to ? span.end : to
    return { ...span, start: start > most ? most : start }
  }
  if (part === "end") {
    const end = addDays(span.end, days)
    const least = span.start > from ? span.start : from
    return { ...span, end: end < least ? least : end }
  }
  const by = Math.min(
    Math.max(days, daysBetween(span.end, from)),
    daysBetween(span.start, to)
  )
  return { start: addDays(span.start, by), end: addDays(span.end, by) }
}

/** The part of a span inside the range, as day columns from 0, or null when it is outside. */
function columnsOf(span: Span, from: string, days: number) {
  const first = daysBetween(from, span.start)
  const last = daysBetween(from, span.end)
  if (last < 0 || first >= days) return null
  return {
    first: Math.max(first, 0),
    last: Math.min(last, days - 1),
    cutStart: first < 0,
    cutEnd: last >= days,
  }
}

interface PlacedBar {
  bar: TimelineBar
  first: number
  last: number
  cutStart: boolean
  cutEnd: boolean
  lane: number
}
interface PlacedRow {
  row: TimelineRow
  top: number
  height: number
  bars: PlacedBar[]
}
interface Section {
  group: string | undefined
  rows: PlacedRow[]
}

/** Rows in their groups with their bars in lanes: bars of a row that share a day are drawn under each other. */
function layOut(
  rows: TimelineRow[],
  bars: TimelineBar[],
  from: string,
  days: number
): { sections: Section[]; height: number } {
  const groups = new Map<string, TimelineRow[]>()
  for (const row of rows) {
    const key = row.group === undefined ? `row:${row.id}` : `group:${row.group}`
    groups.set(key, [...(groups.get(key) ?? []), row])
  }
  const barsOf = new Map<string, PlacedBar[]>()
  for (const bar of bars) {
    const at = columnsOf(bar, from, days)
    if (at)
      barsOf.set(bar.rowId, [
        ...(barsOf.get(bar.rowId) ?? []),
        { bar, ...at, lane: 0 },
      ])
  }
  let top = 0
  const sections: Section[] = []
  for (const members of groups.values()) {
    const group = members[0]?.group
    if (group !== undefined) top += GROUP
    const placed = members.map((row) => {
      const inRow = (barsOf.get(row.id) ?? []).sort((a, b) => a.first - b.first)
      const laneEnds: number[] = []
      for (const bar of inRow) {
        const free = laneEnds.findIndex((end) => end < bar.first)
        bar.lane = free === -1 ? laneEnds.length : free
        laneEnds[bar.lane] = bar.last
      }
      const height = Math.max(laneEnds.length, 1) * LANE + 2 * ROW_PAD
      const result = { row, top, height, bars: inRow }
      top += height
      return result
    })
    // Rows without a group that follow each other are one list.
    const previous = sections[sections.length - 1]
    if (group === undefined && previous && previous.group === undefined)
      previous.rows.push(...placed)
    else sections.push({ group, rows: placed })
  }
  return { sections, height: top }
}

/**
 * Out of the first bar's edge and into the second's, each from its outer side. Between two edges that face each other it
 * goes along the gap between rows when there is no room; between two equal edges it goes round outside both bars.
 */
function arrowPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  fromEdge: TimelineEdge,
  toEdge: TimelineEdge
): string {
  const step = 8
  const out = fromEdge === "end" ? step : -step
  if (fromEdge === toEdge) {
    const outside =
      out > 0 ? Math.max(x1, x2) + step : Math.min(x1, x2) - step
    return `M${x1} ${y1}H${outside}V${y2}H${x2}`
  }
  if ((x2 - x1) * Math.sign(out) >= 2 * step)
    return `M${x1} ${y1}h${out}V${y2}H${x2}`
  const between = y2 === y1 ? y1 + LANE / 2 : y1 + (y2 > y1 ? LANE / 2 : -LANE / 2)
  return `M${x1} ${y1}h${out}V${between}H${x2 - out}V${y2}H${x2}`
}

/** Rows of bars across dates, with arrows between bars, that can be moved and resized by mouse, touch or keyboard. */
export function Timeline({
  rows,
  bars: given,
  links = [],
  from,
  to: toProp,
  zoom = "day",
  dayWidth = DAY_WIDTH[zoom],
  today,
  onBarClick,
  onBarChange,
  onLinkAdd,
  onLinkClick,
  weekStartsOn = 1,
  emptyText = "Nothing to show",
  locale = "en-IN",
  labels: labelsProp,
  "aria-label": ariaLabel = "Timeline",
  className,
}: TimelineProps) {
  const labels = { ...LABELS, ...labelsProp }
  const id = useId()
  const helpId = `${id}help`
  const sensors = useDragSensors()
  const scroller = useRef<HTMLDivElement>(null)
  const [spoken, setSpoken] = useState("")

  const to = toProp < from ? from : toProp
  const days = daysBetween(from, to) + 1
  const width = days * dayWidth

  const formats = useMemo(
    () => ({
      date: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }),
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "narrow" }),
    }),
    [locale]
  )
  const dateText = (day: string) => formats.date.format(parseDateOnly(day)!)

  // `draft` is the change being made; `sent` are the changes the caller has not answered. Both are drawn over the bars
  // as given, so the caller's data stays the truth.
  const [draft, setDraft] = useState<(Span & { id: string }) | null>(null)
  const [sent, setSent] = useState<Record<string, Span>>({})
  const queue = useRef(new Map<string, TimelineChange | null>())
  const bars = given
    .filter((bar) => parseDateOnly(bar.start) && parseDateOnly(bar.end))
    .map((bar) => {
      const span = draft?.id === bar.id ? draft : (sent[bar.id] ?? bar)
      return {
        ...bar,
        start: span.start,
        end: span.end < span.start ? span.start : span.end,
      }
    })
  const byId = new Map(bars.map((bar) => [bar.id, bar]))
  const { sections, height } = layOut(rows, bars, from, days)
  const placed = new Map(
    sections.flatMap((section) =>
      section.rows.flatMap((row) =>
        row.bars.map((bar) => [
          bar.bar.id,
          { ...bar, y: row.top + ROW_PAD + bar.lane * LANE + LANE / 2 },
        ])
      )
    ) as [string, PlacedBar & { y: number }][]
  )

  const editable = (bar: TimelineBar) => Boolean(onBarChange) && !bar.disabled

  // One question at a time for each bar: changes made while the caller is still answering wait, and only the last of
  // them is asked, so the answers cannot overtake each other.
  const ask = async (first: TimelineChange, title: string) => {
    if (!onBarChange) return
    if (queue.current.has(first.id)) {
      queue.current.set(first.id, first)
      return
    }
    let next: TimelineChange | null = first
    let kept = true
    while (next) {
      const change: TimelineChange = next
      queue.current.set(change.id, null)
      kept = await wasKept(() => onBarChange(change))
      next = queue.current.get(change.id) ?? null
    }
    queue.current.delete(first.id)
    if (!kept) setSpoken(labels.returned(title))
    setSent((all) => {
      const rest = { ...all }
      delete rest[first.id]
      return rest
    })
  }

  const commit = () => {
    if (!draft) return
    setDraft(null)
    const { id: barId, start, end } = draft
    const bar = given.find((b) => b.id === barId)
    if (!bar) return
    const before = sent[barId] ?? bar
    if (before.start === start && before.end === end) return
    setSent((all) => ({ ...all, [barId]: { start, end } }))
    void ask({ id: barId, rowId: bar.rowId, start, end }, bar.title)
  }

  const change = (bar: TimelineBar, base: Span, part: Part, by: number) => {
    const next = changed(base, part, by, from, to)
    if (next.start === bar.start && next.end === bar.end) return
    setDraft({ id: bar.id, ...next })
    setSpoken(
      labels.changed(bar.title, dateText(next.start), dateText(next.end))
    )
  }

  // The dates a drag began with, and the pointer's place on the time scale: the distance is always counted from there.
  // Not dnd-kit's own distance: it takes off how far the dragged element has moved on the page, and here the drag itself
  // moves it, so whenever dnd-kit measured the bar again (a tooltip closing is enough) the bar jumped.
  const grabbed = useRef<{
    span: Span
    part: Part
    id: string
    x: number
  } | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const capturePointer: CollisionDetection = ({ pointerCoordinates }) => {
    pointer.current = pointerCoordinates
    return []
  }
  // An arrow being drawn: from an edge to the pointer, or to the edge of the bar under it.
  const scale = useRef<SVGSVGElement>(null)
  const drawnFrom = useRef<{ id: string; edge: TimelineEdge } | null>(null)
  const [arrow, setArrow] = useState<DrawnArrow | null>(null)
  const barAt = (x: number, y: number, except: string): DrawnArrow["over"] => {
    for (const { bar, y: middle, first, last, cutStart, cutEnd } of placed.values()) {
      const left = first * dayWidth
      const right = (last + 1) * dayWidth
      if (bar.id === except || bar.disabled) continue
      if (Math.abs(y - middle) > LANE / 2 || x < left || x > right) continue
      const nearEnd = cutStart || x > right - (right - left) / 3
      return { id: bar.id, edge: nearEnd && !cutEnd ? "end" : "start" }
    }
    return null
  }
  const drawArrow = () => {
    const from = drawnFrom.current
    const at = pointer.current
    const box = scale.current?.getBoundingClientRect()
    if (!from || !at || !box) return
    const x = at.x - box.left
    const y = at.y - box.top
    setArrow({
      fromId: from.id,
      fromEdge: from.edge,
      x,
      y,
      over: barAt(x, y, from.id),
    })
  }

  const scrolled = () => scroller.current?.scrollLeft ?? 0
  const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
    const held = active.data.current as Held
    if (held.part === "link") {
      drawnFrom.current = { id: held.barId, edge: held.edge }
      return
    }
    const { barId, part } = held
    const bar = byId.get(barId)
    grabbed.current = bar
      ? {
          id: barId,
          part,
          span: { start: bar.start, end: bar.end },
          x: clientX(activatorEvent) + scrolled(),
        }
      : null
  }
  const onDragMove = () => {
    if (drawnFrom.current) return drawArrow()
    const grab = grabbed.current
    const at = pointer.current
    const bar = grab ? byId.get(grab.id) : undefined
    if (grab && bar && at)
      change(
        bar,
        grab.span,
        grab.part,
        Math.round((at.x + scrolled() - grab.x) / dayWidth)
      )
  }

  const onDragStop = () => {
    grabbed.current = null
    drawnFrom.current = null
    pointer.current = null
    setArrow(null)
  }
  // A key let go, or the focus lost, in the middle of a drag is not the end of the drag.
  const onBarRelease = () => {
    if (!grabbed.current) commit()
  }

  // The arrow keys change the draft; letting go of the key asks the caller, once, however long it was held.
  const onBarKeyDown = (event: KeyboardEvent, bar: TimelineBar) => {
    if (grabbed.current) return
    if (event.key === "Escape" && draft) {
      event.stopPropagation()
      setDraft(null)
      return
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    const by = event.key === "ArrowLeft" ? -1 : 1
    change(bar, bar, event.shiftKey ? "end" : "move", by)
    // Not in jsdom.
    event.currentTarget.scrollIntoView?.({ block: "nearest", inline: "nearest" })
  }

  // Open on today, with a few days before it in sight.
  const todayAt = daysBetween(from, today)
  const todayIn = todayAt >= 0 && todayAt < days
  useEffect(() => {
    if (scroller.current && todayIn)
      scroller.current.scrollLeft = Math.max(todayAt - 3, 0) * dayWidth
  }, [todayAt, todayIn, dayWidth])

  const months = useMemo(() => headerCells(from, days, monthOf), [from, days])
  const units = useMemo(
    () =>
      zoom === "day"
        ? headerCells(from, days, (day) => day)
        : headerCells(from, days, (day) => startOfWeek(day, weekStartsOn)),
    [from, days, zoom, weekStartsOn]
  )

  const drawnLinks = links.flatMap((link) => {
    const { fromId, toId, fromEdge = "end", toEdge = "start" } = link
    const x1 = edgeOf(placed.get(fromId), fromEdge)
    const x2 = edgeOf(placed.get(toId), toEdge)
    // An arrow to or from a day that is not drawn would point at the wrong place.
    if (x1 === null || x2 === null) return []
    const d = arrowPath(
      x1 * dayWidth,
      placed.get(fromId)!.y,
      x2 * dayWidth,
      placed.get(toId)!.y,
      fromEdge,
      toEdge
    )
    return [{ key: `${fromId} ${toId}`, link, d }]
  })
  const draftPath = () => {
    if (!arrow) return null
    const from = placed.get(arrow.fromId)
    const x1 = edgeOf(from, arrow.fromEdge)
    if (!from || x1 === null) return null
    const to = arrow.over ? placed.get(arrow.over.id) : undefined
    const x2 = arrow.over ? edgeOf(to, arrow.over.edge) : null
    return to && arrow.over && x2 !== null
      ? arrowPath(
          x1 * dayWidth,
          from.y,
          x2 * dayWidth,
          to.y,
          arrow.fromEdge,
          arrow.over.edge
        )
      : `M${x1 * dayWidth} ${from.y}L${arrow.x} ${arrow.y}`
  }
  const draftArrow = draftPath()
  const columns = `repeat(${days}, var(--tl-day))`

  const afterText = (barId: string) => {
    const after: string[] = []
    const linked: string[] = []
    for (const link of links) {
      const before = link.toId === barId ? byId.get(link.fromId) : undefined
      if (!before) continue
      const follows = link.fromEdge !== "start" && link.toEdge !== "end"
      ;(follows ? after : linked).push(before.title)
    }
    const texts = [
      ...(after.length > 0 ? [labels.after(after)] : []),
      ...(linked.length > 0 ? [labels.linked(linked)] : []),
    ]
    return texts.length > 0 ? texts.join(". ") : undefined
  }

  const drawRow = ({ row, height: rowHeight, bars: rowBars }: PlacedRow) => (
    <li
      key={row.id}
      data-row={row.id}
      style={{ height: rowHeight }}
      className="border-border-subtle flex border-b"
    >
      <div className="bg-surface border-border text-fg sticky left-0 z-20 flex w-(--tl-label) shrink-0 items-center overflow-hidden border-r px-3 text-sm">
        <div className="min-w-0 flex-1 truncate">{row.label}</div>
      </div>
      <div
        style={{
          gridTemplateColumns: columns,
          gridAutoRows: LANE,
          paddingBlock: ROW_PAD,
        }}
        className="relative grid"
      >
        {(row.offBands ?? []).map((band, index) => {
          const at =
            parseDateOnly(band.from) && parseDateOnly(band.to)
              ? columnsOf({ start: band.from, end: band.to }, from, days)
              : null
          if (!at) return null
          const name = `${band.label ?? labels.offBand}, ${labels.bar(dateText(band.from), dateText(band.to), undefined)}`
          return (
            <span
              key={`${band.from} ${index}`}
              data-off-band=""
              role="img"
              aria-label={name}
              title={name}
              style={{
                left: at.first * dayWidth,
                width: (at.last - at.first + 1) * dayWidth,
              }}
              className="bg-surface-3 absolute inset-y-0"
            />
          )
        })}
        {rowBars.length > 0 ? (
          <ul className="contents">
            {rowBars.map((item) => (
              <Bar
                key={item.bar.id}
                placed={item}
                width={(item.last - item.first + 1) * dayWidth}
                when={labels.bar(
                  dateText(item.bar.start),
                  dateText(item.bar.end),
                  item.bar.progress === undefined
                    ? undefined
                    : Math.round(clampPart(item.bar.progress) * 100)
                )}
                after={afterText(item.bar.id)}
                helpId={editable(item.bar) ? helpId : undefined}
                linkable={Boolean(onLinkAdd) && !item.bar.disabled}
                onClick={
                  onBarClick && !item.bar.disabled
                    ? () =>
                        onBarClick(
                          given.find((b) => b.id === item.bar.id) ?? item.bar
                        )
                    : undefined
                }
                onKeyDown={(event) => onBarKeyDown(event, item.bar)}
                onRelease={onBarRelease}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  )

  return (
    <DndContext
      id={`${id}dnd`}
      sensors={sensors}
      collisionDetection={capturePointer}
      accessibility={QUIET_DND}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={() => {
        onDragStop()
        if (!arrow) return commit()
        if (arrow.over)
          onLinkAdd?.({
            fromId: arrow.fromId,
            toId: arrow.over.id,
            fromEdge: arrow.fromEdge,
            toEdge: arrow.over.edge,
          })
      }}
      onDragCancel={() => {
        onDragStop()
        setDraft(null)
      }}
    >
      <div
        ref={scroller}
        data-slot="timeline"
        data-zoom={zoom}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        style={{ "--tl-day": `${dayWidth}px` } as CSSProperties}
        className={cn(
          "border-border bg-surface rounded-surface focus-visible:ring-ring relative isolate overflow-x-auto border outline-none focus-visible:ring-2",
          "[--tl-label:clamp(7rem,30vw,14rem)]",
          className
        )}
      >
        <span id={helpId} className="hidden">
          {labels.instructions}
        </span>
        <span role="status" aria-live="polite" className="sr-only">
          {spoken}
        </span>
        {rows.length === 0 ? (
          <p className="text-fg-muted sticky left-0 py-8 text-center text-sm">
            {emptyText}
          </p>
        ) : (
          <div
            style={{ width: `calc(var(--tl-label) + ${width}px)` }}
            className="min-w-full"
          >
            {/* Every bar says its own dates, so the scale is not read out cell by cell. */}
            <div
              aria-hidden="true"
              className="border-border bg-surface-2 text-fg-muted flex border-b text-xs"
            >
              <div className="bg-surface-2 border-border sticky left-0 z-20 w-(--tl-label) shrink-0 border-r" />
              <div style={{ width }}>
                <div className="flex h-7 items-center">
                  {months.map((cell) => (
                    <div
                      key={cell.key}
                      style={{ width: cell.days * dayWidth }}
                      className="border-border shrink-0 border-r"
                    >
                      <span className="text-fg sticky left-(--tl-label) inline-block max-w-full truncate px-2 font-medium">
                        {formats.month.format(parseDateOnly(cell.day)!)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex h-8 items-center">
                  {units.map((cell) => (
                    <div
                      key={cell.key}
                      data-unit={cell.day}
                      data-today={
                        (zoom === "day" && cell.day === today) || undefined
                      }
                      style={{ width: cell.days * dayWidth }}
                      className="data-today:text-accent-text shrink-0 overflow-hidden text-center leading-tight whitespace-nowrap data-today:font-semibold"
                    >
                      {zoom === "day" ? (
                        <>
                          <span className="block text-[10px]">
                            {formats.weekday.format(parseDateOnly(cell.day)!)}
                          </span>
                          {Number(cell.day.slice(8))}
                        </>
                      ) : cell.days > 2 ? (
                        dateText(cell.day)
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="relative" style={{ height }}>
              {sections.map((section) =>
                section.group === undefined ? (
                  <ul key={`rows ${section.rows[0]?.row.id}`}>
                    {section.rows.map(drawRow)}
                  </ul>
                ) : (
                  <div
                    key={`group ${section.group}`}
                    role="group"
                    aria-label={section.group}
                  >
                    <div
                      aria-hidden="true"
                      style={{ height: GROUP }}
                      className="border-border-subtle bg-bg-subtle text-fg-muted flex items-center border-b text-xs font-semibold"
                    >
                      <span className="sticky left-0 px-3">
                        {section.group}
                      </span>
                    </div>
                    <ul>{section.rows.map(drawRow)}</ul>
                  </div>
                )
              )}
              {todayIn ? (
                <div
                  data-today-line=""
                  aria-hidden="true"
                  style={{
                    left: `calc(var(--tl-label) + ${(todayAt + 0.5) * dayWidth}px)`,
                  }}
                  className="bg-accent pointer-events-none absolute inset-y-0 w-px"
                />
              ) : null}
              {drawnLinks.length > 0 || onLinkAdd ? (
                <svg
                  ref={scale}
                  aria-hidden="true"
                  width={width}
                  height={height}
                  className="text-fg-muted pointer-events-none absolute top-0 left-(--tl-label)"
                >
                  <defs>
                    <marker
                      id={`${id}arrow`}
                      viewBox="0 0 6 6"
                      refX="6"
                      refY="3"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M0 0L6 3L0 6z" fill="currentColor" />
                    </marker>
                  </defs>
                  {drawnLinks.map(({ key, d, link }) => (
                    <g key={key} className={cn(onLinkClick && "hover:text-fg")}>
                      <path
                        data-link={key}
                        d={d}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        markerEnd={`url(#${id}arrow)`}
                      />
                      {/* The line is thin: a wider one that is not seen takes the click. Bars lie above it. */}
                      {onLinkClick ? (
                        <path
                          data-link-hit={key}
                          d={d}
                          fill="none"
                          stroke="transparent"
                          strokeWidth="12"
                          className="[pointer-events:stroke] cursor-pointer"
                          onClick={() => onLinkClick(link)}
                        />
                      ) : null}
                    </g>
                  ))}
                  {draftArrow ? (
                    <path
                      data-link-draft=""
                      d={draftArrow}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      markerEnd={`url(#${id}arrow)`}
                      className="text-accent"
                    />
                  ) : null}
                </svg>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </DndContext>
  )
}

/** The column line of a bar's edge, or null when the edge is not drawn. */
const edgeOf = (bar: PlacedBar | undefined, edge: TimelineEdge) => {
  if (!bar || (edge === "end" ? bar.cutEnd : bar.cutStart)) return null
  return edge === "end" ? bar.last + 1 : bar.first
}

/** Where a mouse or a finger was when it began a drag. */
const clientX = (event: Event) =>
  "touches" in event
    ? ((event as TouchEvent).touches[0]?.clientX ?? 0)
    : (event as MouseEvent).clientX

const clampPart = (part: number) => Math.min(Math.max(part, 0), 1)

/** The range cut into cells of days with one key (a month, a week, a day). A cell at either end may be a part. */
function headerCells(
  from: string,
  days: number,
  keyOf: (day: string) => string
): { key: string; day: string; days: number }[] {
  const cells: { key: string; day: string; days: number }[] = []
  for (let i = 0; i < days; i += 1) {
    const day = addDays(from, i)
    const key = keyOf(day)
    const last = cells[cells.length - 1]
    if (last?.key === key) last.days += 1
    else cells.push({ key, day, days: 1 })
  }
  return cells
}

function Bar({
  placed: { bar, first, last, lane, cutStart, cutEnd },
  width,
  when,
  after,
  helpId,
  linkable,
  onClick,
  onKeyDown,
  onRelease,
}: {
  placed: PlacedBar
  width: number
  when: string
  after: string | undefined
  /** Set when the bar can be changed. */
  helpId: string | undefined
  /** An arrow can be drawn from its ends. */
  linkable: boolean
  onClick: (() => void) | undefined
  onKeyDown: (event: KeyboardEvent) => void
  onRelease: () => void
}) {
  const editable = helpId !== undefined
  const afterId = useId()
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: `move ${bar.id}`,
    data: { barId: bar.id, part: "move" satisfies Part },
    disabled: !editable,
  })
  const tone = bar.tone ?? "accent"
  const look = cn(
    "relative flex h-full w-full min-w-0 items-center overflow-hidden border px-2 text-left text-xs font-medium",
    TONE_SURFACE[bar.disabled ? "muted" : tone],
    bar.disabled && "border-dashed",
    cutStart ? "rounded-l-none border-l-0" : "rounded-l-control",
    cutEnd ? "rounded-r-none border-r-0" : "rounded-r-control"
  )
  const content = (
    <>
      <span className="truncate">{bar.title}</span>
      <span className="sr-only">, {when}</span>
      {bar.progress === undefined ? null : (
        <span
          aria-hidden="true"
          data-progress=""
          style={{ width: `${clampPart(bar.progress) * 100}%` }}
          className={cn("absolute bottom-0 left-0 h-1", TONE_SOLID[tone])}
        />
      )}
    </>
  )
  const describedBy = cn(helpId, after && afterId) || undefined
  return (
    <li
      ref={setNodeRef}
      data-bar={bar.id}
      style={{
        gridColumn: `${first + 1} / ${last + 2}`,
        gridRow: lane + 1,
      }}
      className={cn("group/bar relative z-10 min-w-0 py-0.5", isDragging && "opacity-80")}
    >
      {/* A tone's soft fill may be see-through: without this an arrow behind the bar crosses its title. */}
      <span
        aria-hidden="true"
        className="bg-surface rounded-control absolute inset-x-0 inset-y-0.5"
      />
      <Tooltip content={`${bar.title}, ${when}`}>
        {editable || onClick ? (
          <button
            type="button"
            aria-describedby={describedBy}
            className={cn(
              look,
              "focus-visible:ring-ring outline-none focus-visible:ring-2",
              editable ? "cursor-grab" : "cursor-pointer"
            )}
            {...listeners}
            onClick={onClick}
            {...(editable
              ? { onKeyDown, onKeyUp: onRelease, onBlur: onRelease }
              : {})}
          >
            {content}
          </button>
        ) : (
          <div className={look}>{content}</div>
        )}
      </Tooltip>
      {after ? (
        <span id={afterId} className={editable || onClick ? "hidden" : "sr-only"}>
          {after}
        </span>
      ) : null}
      {editable && width >= EDGES_FROM ? (
        <>
          {cutStart ? null : <Edge barId={bar.id} part="start" />}
          {cutEnd ? null : <Edge barId={bar.id} part="end" />}
        </>
      ) : null}
      {linkable ? (
        <>
          {cutStart ? null : <Dot barId={bar.id} edge="start" />}
          {cutEnd ? null : <Dot barId={bar.id} edge="end" />}
        </>
      ) : null}
    </li>
  )
}

/** The strip at a bar's end that changes its first or last day. The keyboard does it from the bar itself. */
function Edge({ barId, part }: { barId: string; part: "start" | "end" }) {
  const { setNodeRef, listeners } = useDraggable({
    id: `${part} ${barId}`,
    data: { barId, part },
  })
  return (
    <span
      ref={setNodeRef}
      aria-hidden="true"
      data-edge={part}
      {...listeners}
      className={cn(
        "absolute inset-y-0.5 w-2 cursor-ew-resize",
        part === "start" ? "left-0" : "right-0"
      )}
    />
  )
}

/**
 * The dot beside a bar's end that an arrow is drawn from. Seen while the bar is pointed at, and always on touch. It
 * stands below the middle, where arrows come and go, so that both can be reached.
 */
function Dot({ barId, edge }: { barId: string; edge: TimelineEdge }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: `link ${edge} ${barId}`,
    data: { barId, part: "link", edge } satisfies Held,
  })
  return (
    <span
      ref={setNodeRef}
      aria-hidden="true"
      data-link-from={edge}
      {...listeners}
      className={cn(
        "absolute top-5 flex h-3.5 w-5 cursor-crosshair items-center justify-center",
        "pointer-events-none opacity-0 group-hover/bar:pointer-events-auto group-hover/bar:opacity-100",
        "pointer-coarse:pointer-events-auto pointer-coarse:opacity-100",
        isDragging && "opacity-100",
        edge === "start" ? "right-full" : "left-full"
      )}
    >
      <span className="border-accent bg-surface size-2.5 rounded-full border-2" />
    </span>
  )
}
