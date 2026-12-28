// Date-only values: "YYYY-MM-DD" local calendar dates. Never Date.parse, never a time-zone shift: dates are built with
// new Date(y, m - 1, d) and read back with local getters. Months are "YYYY-MM".
const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const MONTH_RE = /^(\d{4})-(\d{2})$/

export type DateOnly = string

const pad = (n: number, w = 2) => String(n).padStart(w, "0")

/** Parse `YYYY-MM-DD` into a local Date, or null when the text is not a real calendar date. */
export function parseDateOnly(v: string | undefined | null): Date | null {
  if (!v) return null
  const m = DATE_ONLY_RE.exec(v)
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const date = new Date(y, mo - 1, d)
  date.setFullYear(y)
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== mo - 1 ||
    date.getDate() !== d
  )
    return null
  return date
}

export function isDateOnly(v: string | undefined | null): v is DateOnly {
  return parseDateOnly(v) !== null
}

/** Format a local Date as `YYYY-MM-DD`. */
export function formatDateOnly(date: Date): DateOnly {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today as a date-only string (local calendar). */
export function todayDateOnly(now: Date = new Date()): DateOnly {
  return formatDateOnly(now)
}

/** -1, 0 or 1; the strings sort the same as the dates. */
export function compareDateOnly(a: DateOnly, b: DateOnly): -1 | 0 | 1 {
  return a < b ? -1 : a > b ? 1 : 0
}

export function addDays(v: DateOnly, n: number): DateOnly {
  const d = parseDateOnly(v)
  if (!d) return v
  return formatDateOnly(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n))
}

export function daysInMonth(year: number, month1: number): number {
  return new Date(year, month1, 0).getDate()
}

/** Add months, keeping the day and clamping to the end of a shorter month (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(v: DateOnly, n: number): DateOnly {
  const d = parseDateOnly(v)
  if (!d) return v
  const total = d.getFullYear() * 12 + d.getMonth() + n
  const y = Math.floor(total / 12)
  const m = total - y * 12
  const day = Math.min(d.getDate(), daysInMonth(y, m + 1))
  return formatDateOnly(new Date(y, m, day))
}

export function addYears(v: DateOnly, n: number): DateOnly {
  return addMonths(v, n * 12)
}

/** Start of the week containing `v` (`weekStartsOn` 0 = Sunday, 1 = Monday). */
export function startOfWeek(v: DateOnly, weekStartsOn: 0 | 1 = 1): DateOnly {
  const d = parseDateOnly(v)
  if (!d) return v
  const diff = (d.getDay() - weekStartsOn + 7) % 7
  return addDays(v, -diff)
}

export function endOfWeek(v: DateOnly, weekStartsOn: 0 | 1 = 1): DateOnly {
  return addDays(startOfWeek(v, weekStartsOn), 6)
}

export function startOfMonth(v: DateOnly): DateOnly {
  return `${v.slice(0, 7)}-01`
}

export function monthOf(v: DateOnly): string {
  return v.slice(0, 7)
}

export function parseMonth(m: string | undefined | null): [number, number] | null {
  if (!m) return null
  const r = MONTH_RE.exec(m)
  if (!r) return null
  const mo = Number(r[2])
  if (mo < 1 || mo > 12) return null
  return [Number(r[1]), mo]
}

export function addMonthsToMonth(m: string, n: number): string {
  return monthOf(addMonths(`${m}-01`, n))
}

/** The weeks of a month: arrays of 7 date-only strings, padded with the neighbouring months' days. */
export function monthGrid(month: string, weekStartsOn: 0 | 1 = 1): DateOnly[][] {
  const first = `${month}-01`
  const parsed = parseMonth(month)
  if (!parsed) return []
  const last = `${month}-${pad(daysInMonth(parsed[0], parsed[1]))}`
  const start = startOfWeek(first, weekStartsOn)
  const end = endOfWeek(last, weekStartsOn)
  const weeks: DateOnly[][] = []
  let cur = start
  while (cur <= end) {
    const week: DateOnly[] = []
    for (let i = 0; i < 7; i++) {
      week.push(cur)
      cur = addDays(cur, 1)
    }
    weeks.push(week)
  }
  return weeks
}

/** Clamp into [min, max] (either may be undefined). */
export function clampDateOnly(
  v: DateOnly,
  min?: DateOnly,
  max?: DateOnly
): DateOnly {
  if (min && v < min) return min
  if (max && v > max) return max
  return v
}
