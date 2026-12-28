"use client"

import { CalendarDays, X } from "lucide-react"
import { useId, useRef, useState, type FocusEventHandler } from "react"

import { cn } from "../lib/cn"
import {
  addDays,
  parseDateOnly,
  startOfMonth,
  todayDateOnly,
} from "../lib/date-only"
import { IconButton } from "./button"
import { Calendar, type CalendarRange } from "./calendar"
import type { ControlSize } from "./input"
import { Popover } from "./popover"

/*
 * The trigger wears the Input field look (same literals as input.tsx: no cross-file class map). It is a button, not a
 * typed box: the value is chosen in the calendar, so FFR kind = date, no typing filter, the hidden input carries the
 * normalised `YYYY-MM-DD`.
 */
const FIELD_HEAD =
  "flex w-full items-center gap-2 border border-control bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))] text-start text-fg "
const FIELD_GEOMETRY =
  "rounded-[var(--sf-radius-field,var(--sf-radius-control))] px-3 text-control-size leading-normal h-field-md " +
  "shadow-[var(--sf-field-shadow,0_0_#0000)] "
const FIELD_TAIL =
  "transition-[border-color,box-shadow] duration-(--sf-duration-fast) ease-sf outline-none " +
  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring " +
  "disabled:cursor-not-allowed disabled:opacity-50 " +
  "data-[invalid]:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))] aria-invalid:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]"
/** The default trigger, unchanged since 1.0.0. */
const FIELD = FIELD_HEAD + FIELD_GEOMETRY + FIELD_TAIL
/** `controlSize` (1.1.0): the Input's sized geometry (same literals as input.tsx), which has no field shadow. */
const SIZE: Record<ControlSize, string> = {
  xs: "h-7 rounded-control px-2 text-[13px]",
  sm: "h-9 rounded-control px-2 text-[13px]",
  md: "h-10 rounded-control px-3 text-[14px]",
  lg: "h-11 rounded-control px-3 text-[14px]",
}
/** `prefilled` (1.1.0): an agent-filled value, the Input's wash (same literals as input.tsx). */
const PREFILLED =
  "data-[prefilled=true]:bg-[var(--sf-accent-wash,var(--sf-accent-soft))] data-[prefilled=true]:border-accent/40"

function fieldClass(controlSize: ControlSize | undefined, prefilled?: boolean) {
  return cn(
    controlSize
      ? FIELD_HEAD + SIZE[controlSize] + " leading-normal " + FIELD_TAIL
      : FIELD,
    prefilled && PREFILLED
  )
}

interface PickerCommon {
  min?: string
  max?: string
  placeholder?: string
  disabled?: boolean
  /** Hidden-input name for forms. */
  name?: string
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  /** Ids of elements that describe the trigger: a field's hint or error (1.1.0). */
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  /**
   * A required field (1.1.0, review K M1): the trigger is a button, where `aria-required` is not allowed, so its
   * description starts with screen-reader text "required" (a hidden element it references). Shows nothing.
   */
  required?: boolean
  /** Trigger height and text as the Input's `controlSize`: xs 28 px, sm 36, md 40, lg 44 (1.1.0). */
  controlSize?: ControlSize
  /** Agent-filled value: `data-prefilled="true"` and the wash fill, as the Input (1.1.0). */
  prefilled?: boolean
  /**
   * The calendar's month and year selectors (1.1.0, owner decision OD-15; Calendar `monthYearSelect`): a date years
   * away takes two choices. Default true; `false` shows the month heading instead.
   */
  monthYearSelect?: boolean
  locale?: string
  weekStartsOn?: 0 | 1
  clearable?: boolean
  className?: string
  /** Runs when focus leaves the trigger (1.1.0, review K L4). */
  onBlur?: FocusEventHandler<HTMLButtonElement>
  /** `data-*` attributes, drawn on the trigger (1.1.0, review K L4); the kit's `data-slot` and `data-prefilled` win. */
  [dataAttribute: `data-${string}`]: string | number | boolean | undefined
}

/** The `data-*` attributes among the picker's props, for its trigger (1.1.0). */
function dataAttributesOf(props: object): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props))
    if (key.startsWith("data-")) out[key] = value
  return out
}

function fmt(locale: string, v: string | undefined, year = true) {
  const d = parseDateOnly(v)
  if (!d) return ""
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    ...(year ? { year: "numeric" } : {}),
  }).format(d)
}

function Shell({
  common,
  text,
  hasValue,
  open,
  onOpenChange,
  onClear,
  hidden,
  children,
  width,
  label,
}: {
  common: PickerCommon
  text: string
  hasValue: boolean
  open: boolean
  onOpenChange: (o: boolean) => void
  onClear: () => void
  hidden: { name: string; value: string }[]
  children: React.ReactNode
  width?: string
  label: string
}) {
  const valueId = useId()
  const requiredId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const label0 = common["aria-label"]
  const labelledBy0 = common["aria-labelledby"]
  const showClear = Boolean(common.clearable && hasValue && !common.disabled)
  const describedBy =
    [common.required ? requiredId : "", common["aria-describedby"] ?? ""]
      .filter(Boolean)
      .join(" ") || undefined
  return (
    <div ref={wrapRef} className={cn("relative w-full", common.className)}>
      <Popover
        open={open}
        onOpenChange={onOpenChange}
        align="start"
        padding="default"
        label={label}
        {...(width ? { width } : {})}
        trigger={
          <button
            {...dataAttributesOf(common)}
            type="button"
            id={common.id}
            {...(common.onBlur ? { onBlur: common.onBlur } : {})}
            data-slot="date-picker-trigger"
            disabled={common.disabled}
            // A caller's label must not hide the chosen date: the name is the label followed by the shown value.
            {...(labelledBy0
              ? { "aria-labelledby": `${labelledBy0} ${valueId}` }
              : label0
                ? { "aria-label": `${label0}: ${text}` }
                : {})}
            aria-invalid={common["aria-invalid"]}
            {...(describedBy ? { "aria-describedby": describedBy } : {})}
            {...(common.prefilled ? { "data-prefilled": "true" } : {})}
            aria-haspopup="dialog"
            className={cn(
              fieldClass(common.controlSize, common.prefilled),
              showClear && "pe-10"
            )}
          >
            <CalendarDays
              aria-hidden
              className="text-fg-muted size-4 shrink-0"
            />
            <span
              id={valueId}
              className={cn(
                "min-w-0 flex-1 truncate",
                !hasValue && "text-fg-subtle"
              )}
            >
              {text}
            </span>
            {common.required ? (
              <span id={requiredId} hidden>
                required
              </span>
            ) : null}
          </button>
        }
      >
        {children}
      </Popover>
      {showClear ? (
        <IconButton
          label="Clear date"
          variant="ghost"
          size="sm"
          className="absolute end-1 top-1/2 -translate-y-1/2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => {
            onClear()
            // The clear button unmounts: put focus on the trigger, not on <body>.
            wrapRef.current
              ?.querySelector<HTMLElement>("[data-slot=date-picker-trigger]")
              ?.focus()
          }}
        >
          <X aria-hidden className="size-4" />
        </IconButton>
      ) : null}
      {common.name
        ? hidden.map((h) => (
            <input key={h.name} type="hidden" name={h.name} value={h.value} />
          ))
        : null}
    </div>
  )
}

export interface DatePickerProps extends PickerCommon {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  isDateDisabled?: (value: string) => boolean
}

/** A text-field-looking trigger that opens a Calendar in a popover. Value: `YYYY-MM-DD`; `""` clears. */
export function DatePicker(props: DatePickerProps) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    isDateDisabled,
    placeholder = "Select a date",
    locale = "en-IN",
    weekStartsOn,
    min,
    max,
    name,
    monthYearSelect = true,
  } = props
  const [inner, setInner] = useState(defaultValue ?? "")
  const value = valueProp !== undefined ? valueProp : inner
  const [open, setOpen] = useState(false)
  const valid = parseDateOnly(value) ? value : ""
  const set = (v: string) => {
    if (valueProp === undefined) setInner(v)
    onValueChange?.(v)
  }
  return (
    <Shell
      common={props}
      text={valid ? fmt(locale, valid) : placeholder}
      hasValue={Boolean(valid)}
      open={open}
      onOpenChange={setOpen}
      onClear={() => set("")}
      hidden={name ? [{ name, value: valid }] : []}
      label="Choose date"
    >
      <Calendar
        {...(valid ? { value: valid } : {})}
        {...(!valid ? { value: "" } : {})}
        {...(min ? { min } : {})}
        {...(max ? { max } : {})}
        {...(isDateDisabled ? { isDateDisabled } : {})}
        {...(weekStartsOn !== undefined ? { weekStartsOn } : {})}
        locale={locale}
        monthYearSelect={monthYearSelect}
        onValueChange={(v) => {
          set(v)
          setOpen(false)
        }}
      />
    </Shell>
  )
}

export interface DateRangePreset {
  label: string
  range: () => { from: string; to: string }
}

export interface DateRangePickerProps extends PickerCommon {
  value?: CalendarRange
  defaultValue?: CalendarRange
  onValueChange?: (value: CalendarRange) => void
  isDateDisabled?: (value: string) => boolean
  /** Default: Today, Last 7 days, This month. `[]` hides the list. */
  presets?: DateRangePreset[]
}

export const DEFAULT_RANGE_PRESETS: DateRangePreset[] = [
  {
    label: "Today",
    range: () => {
      const t = todayDateOnly()
      return { from: t, to: t }
    },
  },
  {
    label: "Last 7 days",
    range: () => {
      const t = todayDateOnly()
      return { from: addDays(t, -6), to: t }
    },
  },
  {
    label: "This month",
    range: () => {
      const t = todayDateOnly()
      const from = startOfMonth(t)
      const y = Number(t.slice(0, 4))
      const m = Number(t.slice(5, 7))
      const last = new Date(y, m, 0).getDate()
      return { from, to: `${t.slice(0, 7)}-${String(last).padStart(2, "0")}` }
    },
  },
]

/** A preset is offered only when every day of it is inside min and max and none is disabled. */
function rangeAllowed(
  r: { from: string; to: string },
  min?: string,
  max?: string,
  isDateDisabled?: (v: string) => boolean
) {
  if ((min && r.from < min) || (max && r.to > max)) return false
  if (!isDateDisabled) return true
  for (let c = r.from; c <= r.to; c = addDays(c, 1))
    if (isDateDisabled(c)) return false
  return true
}

/** A trigger that opens preset buttons beside a range Calendar. Value `{from, to}` of `YYYY-MM-DD`. */
export function DateRangePicker(props: DateRangePickerProps) {
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    isDateDisabled,
    placeholder = "Select a date range",
    locale = "en-IN",
    weekStartsOn,
    min,
    max,
    name,
    presets = DEFAULT_RANGE_PRESETS,
    monthYearSelect = true,
  } = props
  const [inner, setInner] = useState<CalendarRange>(defaultValue ?? {})
  const value = valueProp !== undefined ? valueProp : inner
  const [open, setOpen] = useState(false)
  // First pick sets `from` only; it is held here until the second pick completes the range.
  const [draft, setDraft] = useState<CalendarRange | null>(null)
  const set = (r: CalendarRange) => {
    if (valueProp === undefined) setInner(r)
    onValueChange?.(r)
  }
  const from = parseDateOnly(value.from) ? value.from : undefined
  const to = parseDateOnly(value.to) ? value.to : undefined
  let text = placeholder
  if (from) {
    const sameYear = !to || from.slice(0, 4) === to.slice(0, 4)
    text = to
      ? `${fmt(locale, from, !sameYear)} – ${fmt(locale, to)}`
      : fmt(locale, from)
  }
  const shown = draft ?? value
  return (
    <Shell
      common={props}
      text={text}
      hasValue={Boolean(from)}
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setDraft(null)
      }}
      onClear={() => set({})}
      hidden={
        name
          ? [
              { name: `${name}From`, value: from ?? "" },
              { name: `${name}To`, value: to ?? "" },
            ]
          : []
      }
      width={presets.length ? "28rem" : undefined}
      label="Choose date range"
    >
      <div className="flex gap-4">
        {presets.length ? (
          <ul
            aria-label="Presets"
            className="flex shrink-0 list-none flex-col gap-1 p-0"
          >
            {presets.map((p) => {
              const r = p.range()
              const allowed = rangeAllowed(r, min, max, isDateDisabled)
              return (
                <li key={p.label}>
                  <button
                    type="button"
                    disabled={!allowed}
                    className="rounded-control text-fg hover:bg-surface-2 w-full px-2 py-1.5 text-start text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                    onClick={() => {
                      set(p.range())
                      setDraft(null)
                      setOpen(false)
                    }}
                  >
                    {p.label}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
        <Calendar
          mode="range"
          range={shown}
          {...(min ? { min } : {})}
          {...(max ? { max } : {})}
          {...(isDateDisabled ? { isDateDisabled } : {})}
          {...(weekStartsOn !== undefined ? { weekStartsOn } : {})}
          locale={locale}
          monthYearSelect={monthYearSelect}
          onRangeChange={(r) => {
            if (r.to) {
              set(r)
              setDraft(null)
              setOpen(false)
            } else setDraft(r)
          }}
        />
      </div>
    </Shell>
  )
}
