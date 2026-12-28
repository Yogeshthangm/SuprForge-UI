"use client"

import {
  useId,
  type ClipboardEvent,
  type FocusEventHandler,
  type Ref,
} from "react"

import { DatePicker } from "../components/date-picker"
import {
  Input,
  RequiredMark,
  Textarea,
  type InputProps,
  type TextareaProps,
} from "../components/input"
import { TimePicker } from "../components/time-picker"
import { cn } from "../lib/cn"
import { RULES, applyRule, type RuleKey } from "../lib/field-rules"

/**
 * RuleInput: the typed box of FFR v1.0. Every box declares its rule; the rule's typing filter and cap run on change and
 * on paste (one code path: onChange), `type` is always "text" (or the "search" visual variant), and `inputMode` comes
 * from the rule. Never `type="number"`. Submit normalisation is `normalizeRule(rule, value)` from `lib/field-rules`.
 * Built on the pack `Input`, so `label`, `hint`, `error`, `controlSize` and `prefilled` work as there.
 *
 * 2.0.0 (OD-15, owner 2026-12-11: no native date or time control): `variant="date"` renders the kit `DatePicker` (a
 * calendar in a popover, value `YYYY-MM-DD`) and `variant="time"` the kit `TimePicker` (a list of times on the kit
 * `Select`, value `HH:MM`), in the same field row (label, hint, error, required mark).
 *
 * Old API kept: `variant` is the input type here (`text` | `date` | `time` | `search`) and `look` is the pack Input
 * variant (`field` | `bare`), as in the HRMS package.
 */
type BaseInputProps = Omit<
  InputProps,
  "type" | "onChange" | "value" | "maxLength" | "inputMode" | "variant"
>

export interface RuleInputProps extends BaseInputProps {
  rule: RuleKey
  value: string
  onValueChange: (value: string) => void
  /**
   * "text" (default) and "search" are typed boxes. "date" renders the kit `DatePicker`: the value is `YYYY-MM-DD` (`""`
   * when empty), `min` and `max` bound the calendar, `name` is carried by a hidden input. "time" renders the kit
   * `TimePicker`: the value is `HH:MM` (a stored `HH:MM:SS` shows as `HH:MM`), `min` and `max` bound the list (an
   * `HH:MM:SS` bound is read as `HH:MM`) and `step` spaces it in MINUTES, as the TimePicker (default 15; review K L3:
   * no native box remains, so the native seconds are gone). For both, the rule is kept for the call's shape;
   * the picker only offers valid values. Input-only props (`ref`, `look`, `autoComplete`, DOM event handlers) do not
   * apply to a picker.
   */
  variant?: "text" | "date" | "time" | "search"
  /** The pack Input look (`field` form box, `bare` borderless). */
  look?: InputProps["variant"]
  ref?: Ref<HTMLInputElement>
}

/**
 * The native `maxLength` cuts a paste to the cap before the rule's filter runs, so characters the rule would drop use up
 * the cap. A paste is therefore filtered here first: the text is inserted at the selection, then the rule's filter and cap
 * run on the whole value. Typing keeps the native cap.
 */
function pasteThroughRule(
  rule: RuleKey,
  e: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  onValueChange: (value: string) => void
) {
  const el = e.currentTarget
  const text = e.clipboardData.getData("text")
  if (!text) return
  e.preventDefault()
  const start = el.selectionStart ?? el.value.length
  const end = el.selectionEnd ?? el.value.length
  const next = applyRule(
    rule,
    el.value.slice(0, start) + text + el.value.slice(end)
  )
  onValueChange(next)
  const caret = Math.min(
    next.length,
    applyRule(rule, el.value.slice(0, start) + text).length
  )
  queueMicrotask(() => {
    try {
      el.setSelectionRange(caret, caret)
    } catch {
      // The box type has no selection (date, time): nothing to place.
    }
  })
}

export function RuleInput({
  rule,
  value,
  onValueChange,
  variant = "text",
  look,
  ref,
  ...props
}: RuleInputProps) {
  if (variant === "date" || variant === "time")
    return (
      <RulePicker
        {...props}
        variant={variant}
        value={value}
        onValueChange={onValueChange}
      />
    )
  const r = RULES[rule]
  return (
    <Input
      {...props}
      {...(ref ? ({ ref } as object) : {})}
      {...(look ? { variant: look } : {})}
      type={variant}
      inputMode={r.inputMode}
      maxLength={r.cap}
      value={value}
      onPaste={(e) => pasteThroughRule(rule, e, onValueChange)}
      onChange={(e) => onValueChange(applyRule(rule, e.target.value))}
    />
  )
}

/*
 * The field row of a picker: the same literals as the Input field shell (input.tsx) and FormField (no cross-file class
 * map). The error replaces the hint, as in the Input field shell.
 */
const ROW =
  "flex w-full flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]"
const LABEL =
  "text-sm font-control text-fg leading-[var(--sf-field-label-leading,calc(1.25/0.875))]"
const LABEL_INVALID =
  "data-[invalid]:text-[color:var(--sf-field-label-invalid,var(--sf-fg))]"
const ERROR =
  "text-danger-text text-[length:var(--sf-field-error-size,var(--sf-text-xs))] leading-[var(--sf-field-error-leading,calc(1/0.75))]"
const HINT =
  "text-fg-muted text-[length:var(--sf-field-hint-size,var(--sf-text-xs))] leading-[var(--sf-field-hint-leading,calc(1/0.75))]"

/** `HH:MM` of a stored `HH:MM` or `HH:MM:SS`; anything else unchanged. */
const toHHmm = (v: string) =>
  /^\d{2}:\d{2}:\d{2}$/.test(v) ? v.slice(0, 5) : v
const attr = (v: string | number | readonly string[] | undefined) =>
  typeof v === "string" && v ? v : undefined

/**
 * `RuleInput` with `variant="date"` or `"time"` (2.0.0, OD-15): the kit `DatePicker` or `TimePicker` in a field row.
 * The label names the trigger (date: `aria-labelledby`, so the name is the label followed by the shown date; time:
 * `aria-label`), the hint or error describes it (`aria-describedby`), the error is announced (`role="alert"`) and marks
 * the trigger invalid, and `required` shows the marker and is announced (date: the trigger's description starts with
 * "required", review K M1; time: `aria-required` on its combobox). A field that is not `required` can be emptied
 * again: the picker's Clear ("Clear date", "Clear time") sets `""` (review K H1). Without a label, hint or error the
 * picker stands alone, as the Input does.
 */
function RulePicker({
  variant,
  value,
  onValueChange,
  label,
  hint,
  error,
  required,
  disabled,
  name,
  id,
  placeholder,
  min,
  max,
  step,
  className,
  fieldClassName,
  controlSize,
  prefilled,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  onBlur,
  ...rest
}: Omit<BaseInputProps, "ref"> & {
  variant: "date" | "time"
  value: string
  onValueChange: (value: string) => void
}) {
  // id, onBlur and data-* go on the picker's trigger (review K L4); other input-only props do not apply to a picker.
  const forwarded = {
    ...Object.fromEntries(
      Object.entries(rest).filter(([key]) => key.startsWith("data-"))
    ),
    ...(id ? { id } : {}),
    // The handler gets the trigger's blur event (a button or a combobox, not an input).
    ...(onBlur
      ? { onBlur: onBlur as unknown as FocusEventHandler<HTMLElement> }
      : {}),
  }
  const base = useId()
  const labelId = `${base}-label`
  const hintId = `${base}-hint`
  const errorId = `${base}-error`
  const note = error ? errorId : hint ? hintId : undefined
  const describedBy =
    [ariaDescribedBy, note].filter(Boolean).join(" ") || undefined
  const invalid =
    Boolean(error) || ariaInvalid === true || ariaInvalid === "true"
  // An aria-label alone is drawn as a hidden labelling element, so the date trigger keeps "label, then the shown date".
  const labelledBy =
    ariaLabelledBy ?? (label || ariaLabel ? labelId : undefined)
  const control =
    variant === "date" ? (
      <DatePicker
        {...forwarded}
        value={value}
        onValueChange={onValueChange}
        {...(name ? { name } : {})}
        {...(placeholder ? { placeholder } : {})}
        {...(attr(min) ? { min: attr(min) } : {})}
        {...(attr(max) ? { max: attr(max) } : {})}
        {...(disabled ? { disabled: true } : {})}
        {...(required ? { required: true } : { clearable: true })}
        {...(labelledBy ? { "aria-labelledby": labelledBy } : {})}
        {...(describedBy ? { "aria-describedby": describedBy } : {})}
        {...(invalid ? { "aria-invalid": true } : {})}
        {...(controlSize ? { controlSize } : {})}
        {...(prefilled ? { prefilled: true } : {})}
        {...(className ? { className } : {})}
      />
    ) : (
      <TimePicker
        {...forwarded}
        value={toHHmm(value)}
        onValueChange={onValueChange}
        {...(name ? { name } : {})}
        {...(placeholder ? { placeholder } : {})}
        {...(attr(min) ? { min: toHHmm(attr(min) as string) } : {})}
        {...(attr(max) ? { max: toHHmm(attr(max) as string) } : {})}
        {...(Number(step) >= 1 ? { step: Number(step) } : {})}
        {...(disabled ? { disabled: true } : {})}
        {...(required ? { required: true } : { clearable: true })}
        {...(label || ariaLabel ? { "aria-label": label || ariaLabel } : {})}
        {...(describedBy ? { "aria-describedby": describedBy } : {})}
        {...(invalid ? { invalid: true } : {})}
        {...(controlSize ? { controlSize } : {})}
        {...(prefilled ? { prefilled: true } : {})}
        {...(className ? { className } : {})}
      />
    )
  if (!label && !hint && !error)
    return ariaLabel && variant === "date" && !ariaLabelledBy ? (
      <>
        <span id={labelId} hidden>
          {ariaLabel}
        </span>
        {control}
      </>
    ) : (
      control
    )
  return (
    <div
      data-slot="rule-picker-field"
      {...(error ? { "data-invalid": "" } : {})}
      className={cn(ROW, fieldClassName)}
    >
      {label ? (
        // A label for a button-like trigger that names it through aria-labelledby or aria-label (no `htmlFor`: a click
        // on it must not open the picker).
        <label
          id={labelId}
          {...(error ? { "data-invalid": "" } : {})}
          className={cn(LABEL, LABEL_INVALID)}
        >
          {label}
          {required ? <RequiredMark /> : null}
        </label>
      ) : ariaLabel && variant === "date" && !ariaLabelledBy ? (
        <span id={labelId} hidden>
          {ariaLabel}
        </span>
      ) : null}
      {control}
      {error ? (
        <p id={errorId} role="alert" className={ERROR}>
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className={HINT}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

type BaseTextareaProps = Omit<
  TextareaProps,
  "onChange" | "value" | "maxLength" | "variant"
>

export interface RuleTextareaProps extends BaseTextareaProps {
  rule: RuleKey
  value: string
  onValueChange: (value: string) => void
  /** The pack Textarea look. */
  look?: TextareaProps["variant"]
  ref?: Ref<HTMLTextAreaElement>
}

export function RuleTextarea({
  rule,
  value,
  onValueChange,
  look,
  ref,
  ...props
}: RuleTextareaProps) {
  const r = RULES[rule]
  return (
    <Textarea
      {...props}
      {...(ref ? ({ ref } as object) : {})}
      {...(look ? { variant: look } : {})}
      maxLength={r.cap}
      value={value}
      onPaste={(e) => pasteThroughRule(rule, e, onValueChange)}
      onChange={(e) => onValueChange(applyRule(rule, e.target.value))}
    />
  )
}
