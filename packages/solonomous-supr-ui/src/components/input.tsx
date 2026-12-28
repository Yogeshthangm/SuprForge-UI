"use client"

import { Field } from "@base-ui/react/field"
import { Input as BaseInput } from "@base-ui/react/input"
import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react"

import { cn } from "../lib/cn"

/*
 * Field geometry (Atlas fidelity A03/A05, WP02). Emitted by every theme (WebAlly glass aliases them to its previous
 * values, so it renders as before):
 *   height       h-field-md        = --sf-field-h-md     (Atlas 42 px = ui-v4 `.ui-v4-field--md`; glass = control-h-md)
 *   text         text-control-size = --sf-control-text   (Atlas 16 px = font-size-base; glass = text-sm)
 *   label weight font-control      = --sf-weight-control (Atlas 600 = `.ui-v4-form-field__label` semibold; glass 500)
 * Optional hooks read with a fallback equal to the pre-WP02 class (a theme that leaves them unset renders as before):
 *   label gap    --sf-field-gap    → 1.5 spacing units (6 px)   (Atlas 4 px = form-field gap spacing-1; SuprWorks 12 px)
 *   line height  --sf-field-leading → 1.625 (textarea); text-sm 1.25/0.875 (choice labels)   (Atlas 1.5)
 *                --sf-select-leading → text-sm 1.25/0.875 (Select trigger)                   (Atlas normal)
 * Single-line inputs use line-height 1.5 (`leading-normal`, as ui-v4): their height is fixed and the browser centres the
 * text, so WebAlly glass stays pixel-identical (measured). The Select trigger is a flex button, where a fractional line
 * height does move the text: it reads --sf-select-leading instead (select.tsx). Borders stay `border-control` (AA
 * ≥ 3:1, owner rule) instead of ui-v4's decorative border-default.
 * P4b-1 hooks (the ui-v1 HRMS field under SuprWorks: shadcn `h-9 rounded-md bg-transparent shadow-xs`; Atlas and glass
 * leave them unset, so the fallbacks are today's classes):
 *   fill         --sf-field-bg      → --sf-surface (every field and the Select field trigger)
 *   radius       --sf-radius-field  → --sf-radius-control (the default geometry; explicit `controlSize` keeps rounded-control)
 *   shadow       --sf-field-shadow  → none (the default geometry)
 * Height stays `h-field-md` (--sf-field-h-md, a theme value). The bare box sets its font size as an arbitrary property,
 * which Tailwind orders before every `text-*` utility, so a consumer's `text-[13px]` (FilterToolbar search) wins.
 */
const DANGER_BORDER =
  "data-[invalid]:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))] aria-invalid:border-[color:var(--sf-danger-border,var(--sf-danger,currentColor))]"
const CORE_HEAD = "w-full border border-control "
const FILL_DEFAULT = "bg-[var(--sf-field-bg,var(--sf-field-fill,var(--sf-surface)))]"
// `tone="muted"`: the filled field on the subtle surface token (replaces the default fill: never two bg classes).
const FILL_MUTED = "bg-surface-2"
const CORE_TAIL =
  " text-fg " +
  "placeholder:text-fg-subtle transition-[border-color,box-shadow] duration-(--sf-duration-fast) ease-sf outline-none " +
  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring " +
  "disabled:cursor-not-allowed disabled:opacity-50 " +
  DANGER_BORDER
/**
 * The pack geometry (radius, padding, text size, shadow); height comes from `h-field-md` or `controlSize`.
 * P7: below md the text size is the optional --sf-field-text-narrow (fallback the control text, so every other theme is
 * unchanged); SuprWorks sets ui-v1's default input and textarea `text-base md:text-sm` (16 px on a phone, which also
 * keeps iOS from zooming into a focused field). Sized fields (`controlSize`) and the bare box keep their own size.
 */
const CONTROL_GEOMETRY =
  "rounded-[var(--sf-radius-field,var(--sf-radius-control))] px-3 text-control-size max-md:text-[length:var(--sf-field-text-narrow,var(--sf-control-text))] shadow-[var(--sf-field-shadow,0_0_#0000)]"

/*
 * SuprWorks looks (R-C3), additive: with none of these props the control renders as before.
 *   variant "field"  the form field (the pack look above); with `controlSize` its height and text follow aio2
 *   variant "bare"   the borderless box inside a pill (prompt, search): no border, fill, padding or radius; ignores controlSize
 *   controlSize      xs 28 px, sm 36 px, md 40 px, lg 44 px (aio2 h-7, h-9, h-10, h-11; 13 px text up to sm, 14 px from md)
 *   prefilled        agent-filled value: data-prefilled="true" and the optional --sf-accent-wash fill
 * Invalid (Field `error` or `aria-invalid`) reads --sf-danger-border, falling back to --sf-danger.
 */
export type ControlSize = "xs" | "sm" | "md" | "lg"
/** `swatch` (Atlas Glass) is for `Input type="color"` only; `Textarea` has no swatch look. */
export type InputVariant = "field" | "bare" | "swatch"
/** `muted` is a filled field on the kit's subtle surface token (same focus ring); `default` is unchanged. Field variant only. */
export type FieldTone = "default" | "muted"
const SIZE: Record<ControlSize, string> = {
  xs: "h-7 rounded-control px-2 text-[13px]",
  sm: "h-9 rounded-control px-2 text-[13px]",
  md: "h-10 rounded-control px-3 text-[14px]",
  lg: "h-11 rounded-control px-3 text-[14px]",
}
// The colour swatch (`type="color"`, variant `swatch`): a bare 24 px native colour well. No `w-full`, and no `outline-none`,
// so the browser's own focus outline shows.
const SWATCH = "size-6 cursor-pointer border-0 bg-transparent p-0"
const PREFILLED =
  "data-[prefilled=true]:bg-[var(--sf-accent-wash,var(--sf-accent-soft))] data-[prefilled=true]:border-accent/40"
// The bare font size is an arbitrary property on purpose (P4b-1). Tailwind orders arbitrary properties before `text-*`
// utilities, so a consumer's `text-*` class wins over it, and FilterToolbar's 13 px search relies on that. This holds in
// every theme, so a bare Input that should keep the control size must not pass a `text-*` class.
const BARE =
  "w-full min-w-0 border-0 bg-transparent p-0 [font-size:var(--sf-control-text)] text-fg placeholder:text-fg-subtle outline-none disabled:cursor-not-allowed disabled:opacity-50"

function controlClass(
  variant: InputVariant | undefined,
  controlSize: ControlSize | undefined,
  prefilled: boolean | undefined,
  tone?: FieldTone
) {
  if (variant === "bare") return BARE
  if (variant === "swatch") return SWATCH
  return cn(
    CORE_HEAD + (tone === "muted" ? FILL_MUTED : FILL_DEFAULT) + CORE_TAIL,
    controlSize ? SIZE[controlSize] : CONTROL_GEOMETRY,
    prefilled && PREFILLED
  )
}

/**
 * Classes shared with Select / Combobox / RadioGroup / Slider labels (kept as literals there: no cross-file class map).
 * P6: the line height is the optional --sf-field-label-leading (fallback text-sm's own line height, so other themes keep
 * the 20 px label); SuprWorks sets ui-v1's FieldLabel `leading-snug` (1.375: 19.25 px). FormField, Select and Combobox
 * repeat the literal.
 */
const LABEL =
  "text-sm font-control text-fg leading-[var(--sf-field-label-leading,calc(1.25/0.875))]"
/**
 * P4b-1, an invalid field (ui-v1 components/field.tsx: the invalid Field is `text-destructive`, FieldError `text-sm`):
 * the label turns the optional --sf-field-label-invalid (fallback fg, so other themes keep the fg label) through Base
 * UI's `data-invalid`; the error text reads --sf-field-error-size / -leading (fallback text-xs). FormField repeats the
 * same literals (no cross-file class map).
 */
const LABEL_INVALID =
  "data-[invalid]:text-[color:var(--sf-field-label-invalid,var(--sf-fg))]"
const ERROR =
  "text-danger-text text-[length:var(--sf-field-error-size,var(--sf-text-xs))] leading-[var(--sf-field-error-leading,calc(1/0.75))]"
/**
 * P5 R5, the hint (ui-v1 FieldDescription `text-sm leading-normal`): its size and line height are the optional
 * --sf-field-hint-size / -leading (fallback text-xs and its line height, so other themes keep the 12 px hint). FormField
 * repeats the same literal.
 */
const HINT =
  "text-fg-muted text-[length:var(--sf-field-hint-size,var(--sf-text-xs))] leading-[var(--sf-field-hint-leading,calc(1/0.75))]"

/**
 * The visible required marker: an `aria-hidden` asterisk with a margin gap (no text space), so the control's accessible
 * name is the bare label (`aria-required` / `required` says it is required).
 */
export function RequiredMark() {
  return (
    <span
      aria-hidden="true"
      data-slot="required-mark"
      className="text-danger-text ms-1"
    >
      *
    </span>
  )
}

interface FieldShellProps {
  label?: string
  required?: boolean
  hint?: string
  error?: string
  className?: string
  children: ReactNode
}

function FieldShell({
  label,
  required,
  hint,
  error,
  className,
  children,
}: FieldShellProps) {
  return (
    <Field.Root
      invalid={Boolean(error)}
      className={cn(
        "flex w-full flex-col gap-[var(--sf-field-gap,calc(var(--spacing)*1.5))]",
        className
      )}
    >
      {label ? (
        <Field.Label className={cn(LABEL, LABEL_INVALID)}>
          {label}
          {required ? <RequiredMark /> : null}
        </Field.Label>
      ) : null}
      {children}
      {/* P5 R11: announced (`role="alert"`), as ui-v1's FieldError and the pack's FormField error line; Base UI's
          Field.Error is a plain div (described by the control, never announced). */}
      {error ? (
        <Field.Error match role="alert" className={ERROR}>
          {error}
        </Field.Error>
      ) : hint ? (
        <Field.Description className={HINT}>{hint}</Field.Description>
      ) : null}
    </Field.Root>
  )
}

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  label?: string
  hint?: string
  error?: string
  /** Class for the field wrapper; `className` styles the input itself. */
  fieldClassName?: string
  /**
   * `swatch` (Atlas Glass, with `type="color"`): a bare 24 px colour well; it ignores `controlSize` and `prefilled`, and the
   * browser's focus outline stays.
   */
  variant?: InputVariant
  controlSize?: ControlSize
  /** Agent-filled value: sets data-prefilled="true" and the wash fill. */
  prefilled?: boolean
  /** `muted`: a filled field on the subtle surface token. Ignored by the bare and swatch variants. Default `default`. */
  tone?: FieldTone
}

export function Input({
  label,
  hint,
  error,
  className,
  fieldClassName,
  variant,
  controlSize,
  prefilled,
  tone,
  required,
  ...props
}: InputProps) {
  const control = (
    <BaseInput
      data-slot="input"
      {...(variant ? { "data-variant": variant } : {})}
      {...(prefilled ? { "data-prefilled": "true" } : {})}
      className={cn(
        controlClass(variant, controlSize, prefilled, tone),
        variant !== "bare" &&
          variant !== "swatch" &&
          !controlSize &&
          "h-field-md",
        variant !== "bare" && variant !== "swatch" && "leading-normal",
        className
      )}
      {...(required ? { required } : {})}
      {...props}
    />
  )
  if (!label && !hint && !error) return control
  return (
    <FieldShell
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={fieldClassName}
    >
      {control}
    </FieldShell>
  )
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  fieldClassName?: string
  variant?: InputVariant
  prefilled?: boolean
  /** `muted`: a filled field on the subtle surface token. Ignored by the bare variant. Default `default`. */
  tone?: FieldTone
}

export function Textarea({
  label,
  hint,
  error,
  className,
  fieldClassName,
  variant,
  prefilled,
  tone,
  rows = 3,
  required,
  ...props
}: TextareaProps) {
  const control = (
    <Field.Control
      render={
        <textarea rows={rows} {...(required ? { required } : {})} {...props} />
      }
      data-slot="textarea"
      {...(variant ? { "data-variant": variant } : {})}
      {...(prefilled ? { "data-prefilled": "true" } : {})}
      className={cn(
        controlClass(variant, undefined, prefilled, tone),
        "min-h-20 resize-y leading-[var(--sf-field-leading,1.625)]",
        variant !== "bare" && "py-2",
        className
      )}
    />
  )
  return (
    <FieldShell
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={fieldClassName}
    >
      {control}
    </FieldShell>
  )
}
