"use client"

import { X } from "lucide-react"
import { useMemo, useState } from "react"

import { TIME_RE } from "../lib/field-rules"
import { IconButton } from "./button"
import { SelectView, type SelectOption, type SelectProps } from "./select"

const toMinutes = (hhmm: string) => {
  const [h = "0", m = "0"] = hhmm.split(":")
  return Number(h) * 60 + Number(m)
}
const pad = (n: number) => String(n).padStart(2, "0")
const toHHmm = (mins: number) =>
  `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`

/** "09:30" shown in the 12-hour `en-IN` form, e.g. "9:30 am". */
export function formatTime12(hhmm: string): string {
  const mins = toMinutes(hhmm)
  return new Date(2000, 0, 1, Math.floor(mins / 60), mins % 60)
    .toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/ | /g, " ")
}

export interface TimeOptionsInput {
  /** "HH:mm", default "00:00". */
  from?: string
  /** "HH:mm", inclusive, default "23:59". */
  to?: string
  /** Minutes between options, default 15. */
  step?: number
}

/** The options of a time list: value "HH:mm" (24-hour), label in 12-hour en-IN. */
export function timeOptions({
  from = "00:00",
  to = "23:59",
  step = 15,
}: TimeOptionsInput = {}): SelectOption[] {
  if (!TIME_RE.test(from) || !TIME_RE.test(to) || !(step >= 1)) return []
  const out: SelectOption[] = []
  for (let m = toMinutes(from); m <= toMinutes(to); m += Math.floor(step)) {
    const value = toHHmm(m)
    out.push({ value, label: formatTime12(value) })
  }
  return out
}

export interface TimePickerProps extends Pick<
  SelectProps,
  | "label"
  | "disabled"
  | "name"
  | "required"
  | "className"
  | "aria-label"
  | "controlSize"
  | "invalid"
  // 1.1.0: a field's hint or error, and the agent-filled look, as the Select (OD-15, the RuleInput time variant)
  | "aria-describedby"
  | "prefilled"
  // 1.1.0 (review K L4): the trigger's id and blur, as the Select's
  | "id"
  | "onBlur"
> {
  /** `data-*` attributes, drawn on the trigger (1.1.0, review K L4). */
  [dataAttribute: `data-${string}`]: string | number | boolean | undefined
  /** "HH:mm" (24-hour). */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Minutes between options. Default 15. */
  step?: number
  min?: string
  max?: string
  placeholder?: string
  /**
   * A kit "Clear time" button beside the trigger while a value is chosen and the picker is enabled (1.1.0, review K
   * H1): it sets `""` and puts focus back on the trigger, as the DatePicker's Clear does.
   */
  clearable?: boolean
}

/**
 * TimePicker: a list of times on the kit `Select`. The value is a 24-hour "HH:mm" string; the list shows the 12-hour
 * `en-IN` form ("9:30 am"). `min` / `max` bound the list (inclusive). A value that is a valid time but off the list is
 * still shown, so a stored value never disappears. `""` is no time: the placeholder shows.
 */
export function TimePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  step = 15,
  min,
  max,
  placeholder = "Select time",
  clearable,
  ...props
}: TimePickerProps) {
  // Held here when uncontrolled, so Clear can empty a default value too (1.1.0).
  const [inner, setInner] = useState(defaultValue ?? "")
  const value = valueProp !== undefined ? valueProp : inner
  const set = (next: string) => {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }
  const options = useMemo(() => {
    const list = timeOptions({ from: min, to: max, step })
    const extra = [value, defaultValue].filter(
      (v): v is string =>
        !!v && TIME_RE.test(v) && !list.some((o) => o.value === v)
    )
    if (!extra.length) return list
    return [
      ...list,
      ...extra.map((v) => ({ value: v, label: formatTime12(v) })),
    ].sort((a, b) => a.value.localeCompare(b.value))
  }, [min, max, step, value, defaultValue])
  // A clearable picker always passes `actions` (null without a value), so the trigger keeps one element tree and is
  // never mounted again by a pick or a clear (the Select's M-11 rule).
  const clear = clearable ? (
    value && !props.disabled ? (
      <IconButton
        label="Clear time"
        variant="ghost"
        size="sm"
        onClick={(event) => {
          // The button goes away with the value: put focus on the trigger, not on <body>.
          const trigger = event.currentTarget
            .closest("[data-slot=select-row]")
            ?.querySelector<HTMLElement>("[data-slot=select-trigger]")
          set("")
          trigger?.focus()
        }}
      >
        <X aria-hidden className="size-4" />
      </IconButton>
    ) : null
  ) : undefined
  return (
    <SelectView
      {...props}
      value={value || null}
      onValueChange={set}
      options={options}
      placeholder={placeholder}
      {...(clear !== undefined ? { actions: clear } : {})}
    />
  )
}
