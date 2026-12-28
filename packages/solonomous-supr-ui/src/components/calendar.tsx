"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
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
  parseMonth,
  startOfWeek,
  todayDateOnly,
} from "../lib/date-only"
import { IconButton } from "./button"
import { Select, type SelectOption } from "./select"

export interface CalendarRange {
  from?: string
  to?: string
}

interface CalendarBaseProps {
  /** Earliest selectable date, `YYYY-MM-DD`. */
  min?: string
  /** Latest selectable date, `YYYY-MM-DD`. */
  max?: string
  isDateDisabled?: (value: string) => boolean
  /** Shown month, `YYYY-MM` (controlled). */
  month?: string
  defaultMonth?: string
  onMonthChange?: (month: string) => void
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: 0 | 1
  /** BCP 47 locale for every label. Default `en-IN`. */
  locale?: string
  /** Today as `YYYY-MM-DD`. Default: the clock, read after hydration (the server render does not depend on it). */
  today?: string
  className?: string
  "aria-label"?: string
  /**
   * Month and year selectors, two kit `Select`s in place of the month heading (1.1.0, owner decision OD-15): a month
   * years away (a date of birth) takes two choices. The years run from the year of `min` to the year of `max` (1900 and
   * 2099 when either is left out), months outside `min` and `max` are disabled, and a year whose month is outside
   * them shows the nearest allowed month. Default false; `DatePicker` and `DateRangePicker` turn it on.
   */
  monthYearSelect?: boolean
}

/** The years a calendar's year selector offers without `min` or `max` (as MUI X's date pickers: 1900 to 2099). */
export const CALENDAR_YEARS = { from: 1900, to: 2099 } as const

export interface CalendarSingleProps extends CalendarBaseProps {
  mode?: "single"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export interface CalendarRangeProps extends CalendarBaseProps {
  mode: "range"
  range?: CalendarRange
  onRangeChange?: (range: CalendarRange) => void
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps

const NAV = "outline-none focus-visible:ring-2 focus-visible:ring-ring"
const DAY =
  "relative flex size-9 items-center justify-center rounded-control text-sm text-fg outline-none transition-colors duration-(--sf-duration-fast) " +
  "hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring " +
  "aria-disabled:cursor-not-allowed aria-disabled:text-fg-subtle aria-disabled:opacity-50 aria-disabled:hover:bg-transparent " +
  "data-[outside=true]:text-fg-muted " +
  "data-[today=true]:font-semibold data-[today=true]:underline data-[today=true]:underline-offset-4 " +
  "data-[in-range=true]:rounded-none data-[in-range=true]:bg-accent-soft data-[in-range=true]:text-accent-text " +
  "data-[selected=true]:bg-fill data-[selected=true]:text-on-fill data-[selected=true]:hover:bg-fill-hover"

const noSubscribe = () => () => {}

/** A month grid of dates (`YYYY-MM-DD` values), single or range. WAI-ARIA date-grid keyboard model. */
export function Calendar(props: CalendarProps) {
  const {
    min,
    max,
    isDateDisabled,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    weekStartsOn = 1,
    locale = "en-IN",
    today: todayProp,
    className,
    monthYearSelect = false,
  } = props
  const isRange = props.mode === "range"
  const single = props.mode === "range" ? undefined : props
  const rangeProps = props.mode === "range" ? props : undefined

  const [innerValue, setInnerValue] = useState(single?.defaultValue)
  const value = single && single.value !== undefined ? single.value : innerValue
  const [innerRange, setInnerRange] = useState<CalendarRange>({})
  const range: CalendarRange =
    rangeProps && rangeProps.range !== undefined ? rangeProps.range : innerRange

  // The clock is read only on the client (null in the server render and the hydration pass), so the markup cannot disagree.
  const clock = useSyncExternalStore(
    noSubscribe,
    () => todayDateOnly(),
    () => null
  )
  const today: string | null = todayProp ?? clock
  const anchorText = isRange ? range.from : value
  const anchor = parseDateOnly(anchorText) ? (anchorText as string) : null
  const [innerMonth, setInnerMonth] = useState<string | null>(
    parseMonth(defaultMonth)
      ? (defaultMonth as string)
      : anchor
        ? monthOf(anchor)
        : null
  )
  const resolvedMonth =
    monthProp !== undefined && parseMonth(monthProp)
      ? monthProp
      : (innerMonth ?? (today ? monthOf(today) : null))
  const ready = resolvedMonth !== null
  const month = resolvedMonth ?? "1970-01"

  const setMonth = (m: string) => {
    if (monthProp === undefined) setInnerMonth(m)
    onMonthChange?.(m)
  }

  const disabled = (v: string) =>
    Boolean((min && v < min) || (max && v > max) || isDateDisabled?.(v))

  // Roving tabindex: the focus date is kept in state and always shown (the month follows it).
  const [focusDate, setFocusDate] = useState<string | null>(null)
  const grid = useMemo(
    () => monthGrid(month, weekStartsOn),
    [month, weekStartsOn]
  )
  const inMonth = (v: string) => v.startsWith(month)
  const selectedAnchor = isRange ? range.from : value
  const tabDate =
    focusDate && inMonth(focusDate)
      ? focusDate
      : selectedAnchor && inMonth(selectedAnchor)
        ? selectedAnchor
        : today && inMonth(today)
          ? today
          : `${month}-01`

  const gridRef = useRef<HTMLTableElement>(null)
  // A counter, not a flag: each keyboard move bumps it, so the effect runs even when the focus date did not change, and a
  // later re-render (Previous month) never steals focus.
  const [moveTick, setMoveTick] = useState(0)
  const handledTick = useRef(0)
  useEffect(() => {
    if (moveTick === handledTick.current) return
    handledTick.current = moveTick
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-date="${tabDate}"]`)
      ?.focus()
  }, [moveTick, tabDate])

  const fmtDay = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
    [locale]
  )
  const fmtHead = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale]
  )
  const fmtShort = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short" }),
    [locale]
  )
  const fmtLong = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long" }),
    [locale]
  )
  const headingId = useId()
  const fmtMonthName = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long" }),
    [locale]
  )
  const minMonth = min && parseDateOnly(min) ? monthOf(min) : null
  const maxMonth = max && parseDateOnly(max) ? monthOf(max) : null
  const shownYear = Number(month.slice(0, 4))
  const monthOptions = useMemo<SelectOption[]>(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const mm = String(i + 1).padStart(2, "0")
        const key = `${month.slice(0, 4)}-${mm}`
        const out = Boolean(
          (minMonth && key < minMonth) || (maxMonth && key > maxMonth)
        )
        return {
          value: mm,
          label: fmtMonthName.format(new Date(2000, i, 1)),
          ...(out ? { disabled: true } : {}),
        }
      }),
    [month, minMonth, maxMonth, fmtMonthName]
  )
  const yearOptions = useMemo<SelectOption[]>(() => {
    const from = minMonth ? Number(minMonth.slice(0, 4)) : CALENDAR_YEARS.from
    const to = maxMonth ? Number(maxMonth.slice(0, 4)) : CALENDAR_YEARS.to
    const years: number[] = []
    for (let y = from; y <= to; y += 1) years.push(y)
    // The shown year is always offered, so a value outside the range never disappears.
    if (!years.includes(shownYear)) {
      years.push(shownYear)
      years.sort((a, b) => a - b)
    }
    return years.map((y) => ({ value: String(y), label: String(y) }))
  }, [minMonth, maxMonth, shownYear])
  /** A chosen month, moved into `min` and `max`. */
  const showChosen = (m: string) =>
    setMonth(
      minMonth && m < minMonth
        ? minMonth
        : maxMonth && m > maxMonth
          ? maxMonth
          : m
    )

  const select = (v: string) => {
    if (disabled(v)) return
    setFocusDate(v)
    if (!inMonth(v)) setMonth(monthOf(v))
    if (!isRange) {
      if (single && single.value === undefined) setInnerValue(v)
      single?.onValueChange?.(v)
      return
    }
    let next: CalendarRange
    if (range.from && !range.to) {
      const [lo, hi] = v < range.from ? [v, range.from] : [range.from, v]
      // A range may not span a disabled date: such a pick starts a new range instead.
      let blocked = false
      for (let c = lo; c <= hi && !blocked; c = addDays(c, 1))
        if (disabled(c)) blocked = true
      next = blocked ? { from: v } : { from: lo, to: hi }
    } else {
      next = { from: v }
    }
    if (rangeProps && rangeProps.range === undefined) setInnerRange(next)
    rangeProps?.onRangeChange?.(next)
  }

  const goTo = (v: string) => {
    setMoveTick((t) => t + 1)
    setFocusDate(v)
    if (!inMonth(v)) setMonth(monthOf(v))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>, v: string) => {
    let next: string | null = null
    switch (e.key) {
      case "ArrowLeft":
        next = addDays(v, -1)
        break
      case "ArrowRight":
        next = addDays(v, 1)
        break
      case "ArrowUp":
        next = addDays(v, -7)
        break
      case "ArrowDown":
        next = addDays(v, 7)
        break
      case "Home":
        next = startOfWeek(v, weekStartsOn)
        break
      case "End":
        next = endOfWeek(v, weekStartsOn)
        break
      case "PageUp":
        next = e.shiftKey ? addYears(v, -1) : addMonths(v, -1)
        break
      case "PageDown":
        next = e.shiftKey ? addYears(v, 1) : addMonths(v, 1)
        break
      default:
        return
    }
    e.preventDefault()
    goTo(next)
  }

  const [rs, re] = (() => {
    if (!isRange || !range.from) return [undefined, undefined]
    return [range.from, range.to ?? range.from]
  })()
  const headingDate = parseDateOnly(`${month}-01`)
  const weekdays = grid[0] ?? []

  return (
    <div
      data-slot="calendar"
      data-mode={isRange ? "range" : "single"}
      role="group"
      aria-label={props["aria-label"] ?? "Calendar"}
      className={cn("inline-flex w-fit flex-col gap-2", className)}
    >
      {/* With the selectors the row is tighter (gap 4 px, 28 px arrows), so the widest month still fits the grid's 252 px. */}
      <div
        className={cn(
          "flex items-center justify-between",
          monthYearSelect ? "gap-1" : "gap-2"
        )}
      >
        <IconButton
          label="Previous month"
          disabled={Boolean(min && `${month}-01` <= min)}
          variant="ghost"
          size={monthYearSelect ? "xs" : "sm"}
          className={NAV}
          onClick={() => setMonth(addMonthsToMonth(month, -1))}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </IconButton>
        {monthYearSelect && ready ? (
          <div
            data-slot="calendar-month-year"
            className="flex min-w-0 items-center gap-1"
          >
            <Select
              aria-label="Month"
              options={monthOptions}
              value={month.slice(5, 7)}
              onValueChange={(mm) => showChosen(`${month.slice(0, 4)}-${mm}`)}
              controlSize="xs"
              fit
            />
            <Select
              aria-label="Year"
              options={yearOptions}
              value={month.slice(0, 4)}
              onValueChange={(yyyy) =>
                showChosen(`${yyyy}-${month.slice(5, 7)}`)
              }
              controlSize="xs"
              fit
            />
          </div>
        ) : null}
        {/* The month's name labels the grid and is announced on a change; with the selectors it is read, not shown. */}
        <div
          id={headingId}
          aria-live="polite"
          className={
            monthYearSelect ? "sr-only" : "text-fg text-sm font-semibold"
          }
        >
          {ready && headingDate ? fmtHead.format(headingDate) : null}
        </div>
        <IconButton
          label="Next month"
          disabled={Boolean(max && `${addMonthsToMonth(month, 1)}-01` > max)}
          variant="ghost"
          size={monthYearSelect ? "xs" : "sm"}
          className={NAV}
          onClick={() => setMonth(addMonthsToMonth(month, 1))}
        >
          <ChevronRight aria-hidden className="size-4" />
        </IconButton>
      </div>
      {ready ? (
        <table
          ref={gridRef}
          role="grid"
          aria-labelledby={headingId}
          aria-multiselectable={isRange || undefined}
          className="border-collapse"
        >
          <thead>
            <tr>
              {weekdays.map((d) => {
                const date = parseDateOnly(d)!
                return (
                  <th
                    key={d}
                    scope="col"
                    abbr={fmtLong.format(date)}
                    className="text-fg-muted size-9 text-xs font-medium"
                  >
                    {fmtShort.format(date)}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {grid.map((week) => (
              <tr key={week[0]}>
                {week.map((d) => {
                  const date = parseDateOnly(d)!
                  const dis = disabled(d)
                  const isSel = isRange
                    ? d === range.from || d === range.to
                    : d === value
                  const between =
                    isRange && rs && re && d > rs && d < re && !isSel
                  return (
                    <td
                      key={d}
                      role="gridcell"
                      aria-selected={isSel}
                      className="p-0 text-center"
                    >
                      <button
                        type="button"
                        data-date={d}
                        data-selected={isSel}
                        data-in-range={between || undefined}
                        data-today={d === today}
                        data-outside={!inMonth(d)}
                        aria-label={fmtDay.format(date)}
                        aria-disabled={dis || undefined}
                        aria-current={d === today ? "date" : undefined}
                        tabIndex={d === tabDate ? 0 : -1}
                        className={DAY}
                        onClick={() => select(d)}
                        onFocus={() => setFocusDate(d)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            select(d)
                            return
                          }
                          onKeyDown(e, d)
                        }}
                      >
                        {date.getDate()}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  )
}
