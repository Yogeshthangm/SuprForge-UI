"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import {
  addDays,
  addMonths,
  addMonthsToMonth,
  addYears,
  endOfWeek,
  monthGrid,
  monthOf,
  parseDateOnly,
  startOfWeek,
} from "../lib/date-only"
import type { BadgeTone } from "./badge"
import { Button, IconButton } from "./button"
import { Popover } from "./popover"
import { Skeleton } from "./skeleton"
import { formatTime12 } from "./time-picker"
import { TONE_SURFACE } from "./tone-surface"

export interface CalendarItem {
  id: string
  /** `YYYY-MM-DD`. */
  date: string
  /** The last day of an item that runs over several, `YYYY-MM-DD`. The item is drawn on each of its days. */
  endDate?: string
  title: string
  /** `HH:MM`, on the first day. */
  time?: string
  tone?: BadgeTone
  disabled?: boolean
}

export interface EventCalendarLabels {
  previousMonth: string
  nextMonth: string
  today: string
  /** The button of a day with more items than fit. */
  more: (count: number) => string
  /** Added to a day's name, for screen readers. */
  itemCount: (count: number) => string
  /** Shown by the list layout for a month without items. */
  empty: string
  loading: string
}

export interface EventCalendarProps {
  /** The month shown, `YYYY-MM`. */
  month: string
  onMonthChange: (month: string) => void
  items: CalendarItem[]
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: 0 | 1
  /** Today as `YYYY-MM-DD`: the company's day, which the browser does not know. */
  today: string
  onItemClick: (item: CalendarItem) => void
  /** A click on a day, or Enter. Without it, opening a day shows its whole list, or goes to its first item. */
  onDayClick?: (date: string) => void
  /** Items a day shows before "+n more". Default 3. */
  maxPerDay?: number
  /** Replaces what an item's button shows. Its accessible name comes from this content. */
  renderItem?: (item: CalendarItem, date: string) => ReactNode
  loading?: boolean
  /** `auto` (default) is the grid, or the list when the calendar is narrower than 640 px. */
  layout?: "auto" | "grid" | "list"
  /** BCP 47 locale for the names of days and months. Default `en-IN`. */
  locale?: string
  labels?: Partial<EventCalendarLabels>
  /** Default "Calendar". */
  "aria-label"?: string
  className?: string
}

const LABELS: EventCalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  today: "Today",
  more: (count) => `+${count} more`,
  itemCount: (count) =>
    count === 0 ? "no items" : count === 1 ? "1 item" : `${count} items`,
  empty: "Nothing this month",
  loading: "Loading",
}

const NARROW = 640
const WEEKS = 6
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring"

/** Six weeks, whatever the month, so the calendar keeps its height from month to month. */
function sixWeeks(month: string, weekStartsOn: 0 | 1): string[][] {
  const weeks = monthGrid(month, weekStartsOn)
  while (weeks.length > 0 && weeks.length < WEEKS)
    weeks.push(weeks[weeks.length - 1]!.map((day) => addDays(day, 7)))
  return weeks
}

/** The first and last day an `EventCalendar` draws for a month: the range to load items for. */
export function eventCalendarRange(
  month: string,
  weekStartsOn: 0 | 1 = 1
): { from: string; to: string } {
  const days = sixWeeks(month, weekStartsOn).flat()
  return { from: days[0] ?? "", to: days[days.length - 1] ?? "" }
}

/** Each day's items: those that began earlier, then those without a time, then by time. */
function itemsByDay(items: CalendarItem[], from: string, to: string) {
  const days = new Map<string, CalendarItem[]>()
  for (const item of items) {
    if (!parseDateOnly(item.date)) continue
    const end =
      item.endDate && parseDateOnly(item.endDate) && item.endDate > item.date
        ? item.endDate
        : item.date
    const last = end < to ? end : to
    for (
      let day = item.date > from ? item.date : from;
      day <= last;
      day = addDays(day, 1)
    )
      days.set(day, [...(days.get(day) ?? []), item])
  }
  for (const [day, list] of days) {
    const order = (item: CalendarItem) =>
      item.date < day ? "" : (item.time ?? " ")
    list.sort((a, b) =>
      order(a) < order(b) ? -1 : order(a) > order(b) ? 1 : 0
    )
  }
  return days
}

/** True once the element is known to be narrow; false on the server and until it has a width. */
function useNarrow() {
  const ref = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      const width = element.clientWidth
      if (width > 0) setNarrow(width < NARROW)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, narrow }
}

/** A month of dated items: a grid of six weeks, or a list of days where there is little room. */
export function EventCalendar({
  month,
  onMonthChange,
  items,
  weekStartsOn = 1,
  today,
  onItemClick,
  onDayClick,
  maxPerDay = 3,
  renderItem,
  loading = false,
  layout = "auto",
  locale = "en-IN",
  labels: labelsProp,
  "aria-label": ariaLabel = "Calendar",
  className,
}: EventCalendarProps) {
  const labels = { ...LABELS, ...labelsProp }
  const headingId = useId()
  const { ref, narrow } = useNarrow()
  const asList = layout === "list" || (layout === "auto" && narrow)

  const weeks = useMemo(
    () => sixWeeks(month, weekStartsOn),
    [month, weekStartsOn]
  )
  const days = useMemo(() => weeks.flat(), [weeks])
  const byDay = useMemo(
    () => itemsByDay(items, days[0] ?? "", days[days.length - 1] ?? ""),
    [items, days]
  )
  const names = useMemo(
    () => ({
      month: new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }),
      day: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      weekdayLong: new Intl.DateTimeFormat(locale, { weekday: "long" }),
    }),
    [locale]
  )
  const dayName = (day: string) => names.day.format(parseDateOnly(day)!)

  // One tab stop in the grid: the day last focused, else today, else the 1st. Its own items follow it in the tab order.
  const [focusDay, setFocusDay] = useState<string | null>(null)
  const [openDay, setOpenDay] = useState<string | null>(null)
  const tabDay =
    focusDay && days.includes(focusDay)
      ? focusDay
      : today.startsWith(month)
        ? today
        : `${month}-01`

  // A counter, as in Calendar: only a keyboard move takes the focus, never a later render.
  const [moves, setMoves] = useState(0)
  const handledMoves = useRef(0)
  useEffect(() => {
    if (moves === handledMoves.current) return
    handledMoves.current = moves
    ref.current?.querySelector<HTMLElement>(`[data-day="${tabDay}"]`)?.focus()
  }, [moves, tabDay, ref])

  const showMonth = (next: string) => {
    setOpenDay(null)
    onMonthChange(next)
  }

  const onDayKeyDown = (event: KeyboardEvent, day: string) => {
    const years = event.shiftKey
    const steps: Partial<Record<string, () => string>> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => startOfWeek(day, weekStartsOn),
      End: () => endOfWeek(day, weekStartsOn),
      PageUp: () => (years ? addYears(day, -1) : addMonths(day, -1)),
      PageDown: () => (years ? addYears(day, 1) : addMonths(day, 1)),
    }
    const next = steps[event.key]?.()
    if (!next) return
    event.preventDefault()
    setFocusDay(next)
    setMoves((n) => n + 1)
    if (monthOf(next) !== month) showMonth(monthOf(next))
  }

  const openTheDay = (day: string) => {
    if (onDayClick) onDayClick(day)
    else if ((byDay.get(day)?.length ?? 0) > maxPerDay) setOpenDay(day)
    else
      ref.current
        ?.querySelector<HTMLElement>(`[data-items-of="${day}"] button`)
        ?.focus()
  }

  const item = (entry: CalendarItem, day: string, tabbable = true) => (
    <li key={entry.id} className="min-w-0">
      <ItemButton
        item={entry}
        day={day}
        tabbable={tabbable}
        render={renderItem}
        onClick={() => {
          setOpenDay(null)
          onItemClick(entry)
        }}
      />
    </li>
  )

  const listedDays = days.filter(
    (day) => day.startsWith(month) && byDay.has(day)
  )

  return (
    <div
      ref={ref}
      data-slot="event-calendar"
      data-layout={asList ? "list" : "grid"}
      role="group"
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      <div className="flex items-center gap-1">
        <div
          id={headingId}
          aria-live="polite"
          className="text-fg mr-auto text-base font-semibold"
        >
          {days.length > 0
            ? names.month.format(parseDateOnly(`${month}-01`)!)
            : null}
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={today.startsWith(month)}
          onClick={() => showMonth(monthOf(today))}
        >
          {labels.today}
        </Button>
        <IconButton
          label={labels.previousMonth}
          size="sm"
          onClick={() => showMonth(addMonthsToMonth(month, -1))}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </IconButton>
        <IconButton
          label={labels.nextMonth}
          size="sm"
          onClick={() => showMonth(addMonthsToMonth(month, 1))}
        >
          <ChevronRight aria-hidden className="size-4" />
        </IconButton>
      </div>
      {loading ? (
        <span role="status" className="sr-only">
          {labels.loading}
        </span>
      ) : null}

      {asList ? (
        loading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : listedDays.length === 0 ? (
          <p className="text-fg-muted py-6 text-center text-sm">
            {labels.empty}
          </p>
        ) : (
          <ul aria-labelledby={headingId} className="flex flex-col gap-3">
            {listedDays.map((day) => (
              <li key={day} className="flex flex-col gap-1">
                {onDayClick ? (
                  <Button
                    variant="link"
                    tone="muted"
                    className="self-start"
                    aria-current={day === today ? "date" : undefined}
                    onClick={() => onDayClick(day)}
                  >
                    {dayName(day)}
                  </Button>
                ) : (
                  <span
                    className="text-fg-muted text-xs"
                    aria-current={day === today ? "date" : undefined}
                  >
                    {dayName(day)}
                  </span>
                )}
                <ul className="flex flex-col gap-1">
                  {byDay.get(day)!.map((entry) => item(entry, day))}
                </ul>
              </li>
            ))}
          </ul>
        )
      ) : (
        <table
          role="grid"
          aria-labelledby={headingId}
          className="w-full table-fixed border-collapse border border-border"
        >
          <thead>
            <tr>
              {(weeks[0] ?? []).map((day) => (
                <th
                  key={day}
                  scope="col"
                  abbr={names.weekdayLong.format(parseDateOnly(day)!)}
                  className="bg-surface-2 text-fg-muted border border-border py-2 text-xs font-medium"
                >
                  {names.weekday.format(parseDateOnly(day)!)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((day) => {
                  const all = byDay.get(day) ?? []
                  const shown = all.slice(0, maxPerDay)
                  const outside = !day.startsWith(month)
                  const isToday = day === today
                  const tabbable = day === tabDay
                  return (
                    <td
                      key={day}
                      role="gridcell"
                      data-outside={outside || undefined}
                      className={cn(
                        "h-28 border border-border p-1 align-top",
                        outside ? "bg-bg-subtle" : "bg-surface"
                      )}
                      // The day's button is the control; with a pointer the empty part of the day does the same. A click
                      // in the day's popover also arrives here, from outside the cell.
                      onClick={(event) => {
                        const at = event.target as Element
                        if (
                          onDayClick &&
                          event.currentTarget.contains(at) &&
                          !at.closest("button")
                        )
                          onDayClick(day)
                      }}
                    >
                      <button
                        type="button"
                        data-day={day}
                        tabIndex={tabbable ? 0 : -1}
                        aria-label={`${dayName(day)}, ${labels.itemCount(all.length)}`}
                        aria-current={isToday ? "date" : undefined}
                        className={cn(
                          "rounded-pill mb-1 flex size-6 items-center justify-center text-xs",
                          FOCUS,
                          isToday
                            ? "text-on-fill bg-fill font-semibold"
                            : outside
                              ? "text-fg-muted hover:bg-surface-2"
                              : "text-fg hover:bg-surface-2"
                        )}
                        onFocus={() => setFocusDay(day)}
                        onKeyDown={(event) => onDayKeyDown(event, day)}
                        onClick={() => openTheDay(day)}
                      >
                        {Number(day.slice(8))}
                      </button>
                      {loading ? (
                        <Skeleton className="h-5" />
                      ) : all.length > 0 ? (
                        <ul
                          data-items-of={day}
                          className="flex flex-col gap-0.5"
                        >
                          {shown.map((entry) => item(entry, day, tabbable))}
                          {all.length > shown.length ? (
                            <li>
                              <Popover
                                label={dayName(day)}
                                open={openDay === day}
                                onOpenChange={(open) =>
                                  setOpenDay(open ? day : null)
                                }
                                trigger={
                                  <Button
                                    variant="link"
                                    tone="muted"
                                    tabIndex={tabbable ? 0 : -1}
                                    className={cn("px-1", FOCUS)}
                                  >
                                    {labels.more(all.length - shown.length)}
                                  </Button>
                                }
                              >
                                <div className="text-fg mb-2 text-sm font-semibold">
                                  {dayName(day)}
                                </div>
                                <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto">
                                  {all.map((entry) => item(entry, day))}
                                </ul>
                              </Popover>
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function ItemButton({
  item,
  day,
  tabbable,
  render,
  onClick,
}: {
  item: CalendarItem
  day: string
  tabbable: boolean
  render: EventCalendarProps["renderItem"]
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-item={item.id}
      tabIndex={tabbable ? 0 : -1}
      disabled={item.disabled}
      title={render ? undefined : item.title}
      className={cn(
        "block w-full truncate rounded-[4px] border-l-[3px] px-1.5 py-0.5 text-left text-xs",
        "hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50",
        FOCUS,
        TONE_SURFACE[item.tone ?? "neutral"]
      )}
      onClick={onClick}
    >
      {render ? (
        render(item, day)
      ) : (
        <>
          {item.time && item.date === day ? (
            <span className="font-medium">{formatTime12(item.time)} </span>
          ) : null}
          {item.title}
        </>
      )}
    </button>
  )
}
