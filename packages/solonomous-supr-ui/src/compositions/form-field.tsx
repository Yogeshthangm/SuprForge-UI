"use client"

import { createFormHookContexts, useStore } from "@tanstack/react-form"
import { createContext, useId, type ReactNode } from "react"

import { Checkbox } from "../components/checkbox"
import {
  Dropdown,
  DropdownControl,
  type DropdownFieldProps,
  type DropdownMultipleProps,
  type DropdownOption,
  type DropdownSingleProps,
} from "../components/dropdown"
import { Input, RequiredMark, Textarea } from "../components/input"
import type { SelectOption } from "../components/select"
import { cn } from "../lib/cn"
import type { RuleKey } from "../lib/field-rules"
import { RuleInput } from "./rule-input"

/** TanStack Form contexts shared by the field components and `useSuprForm`. */
export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

/** The names of the secret fields (passwords) of a form; `Form` provides it, `PasswordField` registers in it, and the confirm-changes step never lists them. */
export const SecretFieldsContext = createContext<Set<string> | null>(null)

/** One error message per entry: Standard Schema issues (Zod), strings, or anything else as a generic message. */
export function toFieldMessages(errors: readonly unknown[]): string[] {
  // Only real messages: a value that carries none (a map of schema issues, a bare flag) is not shown as text.
  return errors.flatMap((e) => {
    if (typeof e === "string") return e ? [e] : []
    if (typeof e === "object" && e !== null && "message" in e)
      return [String((e as { message: unknown }).message)]
    return []
  })
}

export interface FormFieldProps {
  label: string
  hint?: ReactNode
  /** Shown in danger colour; marks the control invalid. */
  error?: string
  required?: boolean
  /**
   * The control is a wrapper (a `role="group"`) and not a labelable element: the label does not use `htmlFor` (it
   * would point at a div); the control names itself from `labelId` instead.
   */
  group?: boolean
  /**
   * Receives the ids and ARIA attributes to spread on the control. `labelId` is the id of the label, for a control that
   * is a group and cannot be the target of `htmlFor` (see `group`).
   */
  children: (control: {
    id: string
    labelId: string
    "aria-describedby": string | undefined
    "aria-invalid": true | undefined
    "aria-required": true | undefined
  }) => ReactNode
  className?: string
}

/*
 * An invalid row (P4b-1, the same literals as the Input field shell): the label gets `data-invalid` and turns the optional
 * --sf-field-label-invalid (fallback fg); the error text reads --sf-field-error-size / -leading (fallback text-xs).
 * SuprWorks sets ui-v1's danger label and 14 px error (components/field.tsx).
 */
const LABEL_INVALID =
  "data-[invalid]:text-[color:var(--sf-field-label-invalid,var(--sf-fg))]"
const ERROR =
  "text-danger-text text-[length:var(--sf-field-error-size,var(--sf-text-xs))] leading-[var(--sf-field-error-leading,calc(1/0.75))]"
/**
 * P5 R5, the hint (the same literal as the Input field shell): its size and line height are the optional
 * --sf-field-hint-size / -leading (fallback text-xs and its line height). SuprWorks sets ui-v1's FieldDescription
 * `text-sm leading-normal`; the row gap --sf-field-gap is ui-v1's Field `gap-3`.
 */
const HINT =
  "text-fg-muted text-[length:var(--sf-field-hint-size,var(--sf-text-xs))] leading-[var(--sf-field-hint-leading,calc(1/0.75))]"

/**
 * The layout of one form row for a custom control: a label tied to the control, a hint, and an error that is announced
 * (`role="alert"`) and linked with `aria-describedby`. The text fields below (`TextField`...) already do this through
 * the library inputs; use `FormField` for controls that have no built-in field (a date picker, a slider).
 */
export function FormField({
  label,
  hint,
  error,
  required,
  group,
  children,
  className,
}: FormFieldProps) {
  const base = useId()
  const id = `${base}-control`
  const labelId = `${base}-label`
  const hintId = `${base}-hint`
  const errorId = `${base}-error`
  const describedBy =
    [error ? errorId : undefined, hint ? hintId : undefined]
      .filter(Boolean)
      .join(" ") || undefined
  return (
    <div
      data-slot="form-field"
      className={cn(
        "flex flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]",
        className
      )}
    >
      <label
        id={labelId}
        {...(group ? {} : { htmlFor: id })}
        {...(error ? { "data-invalid": "" } : {})}
        className={cn(
          "font-control text-fg text-sm leading-[var(--sf-field-label-leading,calc(1.25/0.875))]",
          LABEL_INVALID
        )}
      >
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      {children({
        id,
        labelId,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required ? true : undefined,
      })}
      {hint ? (
        <p id={hintId} className={HINT}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className={ERROR}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Errors show after the field lost focus once or a submit was attempted (not while the user is still typing the first time). */
function useFieldView<V>() {
  const field = useFieldContext<V>()
  const attempts = useStore(field.form.store, (s) => s.submissionAttempts)
  const meta = useStore(field.store, (s) => s.meta)
  const messages =
    meta.isBlurred || attempts > 0 ? toFieldMessages(meta.errors) : []
  return { field, error: messages[0] }
}

interface BoundProps {
  label: string
  hint?: string
  required?: boolean
  placeholder?: string
  disabled?: boolean
}

export function TextField({
  type = "text",
  autoComplete,
  ...props
}: BoundProps & {
  type?: "text" | "email" | "password" | "tel" | "url" | "number"
  autoComplete?: string
}) {
  const { field, error } = useFieldView<string>()
  return (
    <Input
      {...props}
      type={type}
      {...(autoComplete ? { autoComplete } : {})}
      name={field.name}
      value={field.state.value ?? ""}
      onChange={(e) => field.handleChange(e.target.value)}
      onBlur={field.handleBlur}
      error={error}
      aria-required={props.required || undefined}
    />
  )
}

export function TextareaField({
  rows,
  ...props
}: BoundProps & { rows?: number }) {
  const { field, error } = useFieldView<string>()
  return (
    <Textarea
      {...props}
      {...(rows ? { rows } : {})}
      name={field.name}
      value={field.state.value ?? ""}
      onChange={(e) => field.handleChange(e.target.value)}
      onBlur={field.handleBlur}
      error={error}
      aria-required={props.required || undefined}
    />
  )
}

/** The sentinel a "none" choice travels as: the Select forbids an empty item value; it is stored as "". */
const NONE = "__none__"

/** A `SelectField` option as a Dropdown option (the fields both share; a Select `title` has no Dropdown counterpart). */
function toDropdownOption(option: SelectOption): DropdownOption {
  return {
    value: option.value,
    label: option.label,
    ...(option.group ? { group: option.group } : {}),
    ...(option.description ? { description: option.description } : {}),
    ...(option.disabled ? { disabled: true } : {}),
    ...(option.archived ? { archived: true } : {}),
    ...(option.depth !== undefined ? { depth: option.depth } : {}),
  }
}

export function SelectField({
  options,
  label,
  hint,
  placeholder,
  disabled,
  required,
  noneLabel,
}: BoundProps & {
  options: SelectOption[]
  /** Adds a first choice with this label that clears the value (stored as ""). */
  noneLabel?: string
}) {
  const { field, error } = useFieldView<string>()
  const value = field.state.value ?? ""
  return (
    <FormField
      label={label}
      hint={hint}
      error={error}
      required={required}
      group
    >
      {({ id, labelId, ...aria }) => (
        // A group named by the label and described by the hint and error (a label cannot point at a div).
        // aria-required is not allowed on the wrapper: the combobox (the Select trigger) carries it.
        <div
          id={id}
          role="group"
          aria-labelledby={labelId}
          {...aria}
          aria-required={undefined}
        >
          {/* The kit Dropdown with fixed options (1.1.0, ruling M-11): the engine rule picks the plain list or, above
              10 options, the search box. The row shows and announces the error once; the control is only marked. */}
          <DropdownControl
            aria-label={label}
            {...(required ? { required: true } : {})}
            name={field.name}
            value={
              noneLabel && value === "" ? NONE : value === "" ? null : value
            }
            onValueChange={(v) => {
              field.handleChange(v === null || v === NONE ? "" : v)
              field.handleBlur()
            }}
            options={[
              ...(noneLabel ? [{ value: NONE, label: noneLabel }] : []),
              ...options.map(toDropdownOption),
            ]}
            {...(placeholder ? { placeholder } : {})}
            {...(disabled ? { disabled: true } : {})}
            // The combobox itself is invalid too (danger border, announced), not only its wrapper.
            invalid={Boolean(error)}
          />
        </div>
      )}
    </FormField>
  )
}

/**
 * CONTRACT STUB (piece P-S; P-1 fills it). `Dropdown` bound to the TanStack field (DS-46), beside `SelectField`: the
 * props of `Dropdown` without `value`, `onValueChange`, `error` and `name`. It reads the value (`string | null`, or
 * `string[]` with `multiple`), the name and the first error message from the field, writes with `field.handleChange`
 * then `field.handleBlur`, and follows the form's reset. Tests: components/__tests__/dropdown.test.tsx (DD-11).
 */
export function DropdownField(props: DropdownFieldProps): ReactNode {
  const { field, error } = useFieldView<string | string[] | null>()
  const write = (next: string | string[] | null) => {
    field.handleChange(next)
    field.handleBlur()
  }
  const raw = field.state.value
  if (props.multiple === true) {
    const bound: DropdownMultipleProps = {
      ...props,
      name: field.name,
      ...(error ? { error } : {}),
      value: Array.isArray(raw) ? raw : [],
      onValueChange: (next) => write(next),
    }
    return <Dropdown {...bound} />
  }
  const bound: DropdownSingleProps = {
    ...props,
    name: field.name,
    ...(error ? { error } : {}),
    value: typeof raw === "string" ? raw : null,
    onValueChange: (next) => write(next),
  }
  return <Dropdown {...bound} />
}

/**
 * A text box with its FFR rule (the typing filter and cap run on change and on paste). The bound counterpart of
 * `RuleInput`; `normalizeRule(rule, value)` is still the submit-time step. `variant="date"` is the kit `DatePicker` and
 * `variant="time"` the kit `TimePicker` (2.0.0, OD-15: no native date or time control): a chosen value is written with
 * `field.handleChange` then `field.handleBlur`, as the bound choice fields do, so its error shows once a value was
 * chosen or a submit was attempted. For those two, `min` and `max` bound the calendar or the list and `step` spaces
 * the time list in minutes (review K L3), as on `RuleInput`; the typed box takes none of them.
 */
export function RuleField({
  rule,
  variant = "text",
  autoComplete,
  min,
  max,
  step,
  ...props
}: BoundProps & {
  rule: RuleKey
  variant?: "text" | "date" | "time"
  autoComplete?: string
  /** Date or time only: the earliest value (`YYYY-MM-DD`, or `HH:MM`). */
  min?: string
  /** Date or time only: the latest value. */
  max?: string
  /** Time only: minutes between the listed times (default 15). */
  step?: number
}) {
  const { field, error } = useFieldView<string>()
  if (variant === "date" || variant === "time")
    return (
      <RuleInput
        {...props}
        {...(min ? { min } : {})}
        {...(max ? { max } : {})}
        {...(step !== undefined ? { step } : {})}
        rule={rule}
        variant={variant}
        name={field.name}
        value={field.state.value ?? ""}
        onValueChange={(v) => {
          field.handleChange(v)
          field.handleBlur()
        }}
        error={error}
      />
    )
  return (
    <RuleInput
      {...props}
      rule={rule}
      variant={variant}
      {...(autoComplete ? { autoComplete } : {})}
      name={field.name}
      value={field.state.value ?? ""}
      onValueChange={(v) => field.handleChange(v)}
      onBlur={field.handleBlur}
      error={error}
      aria-required={props.required || undefined}
    />
  )
}

export function CheckboxField({ label, hint, disabled, required }: BoundProps) {
  const { field, error } = useFieldView<boolean>()
  return (
    <div className="flex flex-col gap-1">
      <Checkbox
        label={label}
        name={field.name}
        checked={Boolean(field.state.value)}
        onCheckedChange={(c) => {
          field.handleChange(Boolean(c))
          field.handleBlur()
        }}
        disabled={disabled}
        required={required}
      />
      {hint ? <p className={HINT}>{hint}</p> : null}
      {error ? (
        <p role="alert" className={ERROR}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
