"use client"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group"
import { useState, type CSSProperties, type ReactNode } from "react"

import { cn } from "../lib/cn"

export interface ToggleGroupItem {
  value: string
  label: ReactNode
  icon?: ReactNode
  /** Accessible name when the label is an icon or visually hidden. */
  "aria-label"?: string
  /** `appearance="swatch"` only: the fill, any CSS colour (set as `--sf-swatch`). */
  swatch?: string
  /** `appearance="swatch"` only: a native tooltip. */
  title?: string
  /** `appearance="swatch"` and `"chips"`: extra classes for this item. */
  className?: string
}

interface ToggleGroupBase {
  items: ToggleGroupItem[]
  /** Accessible name of the group (of the toolbar with `role="toolbar"`). */
  label: string
  size?: "sm" | "md"
  /**
   * `default`: the segmented track. `swatch` (Atlas Glass): no track; each item is a 28 px round swatch filled from its
   * `swatch` colour, bordered, the pressed one with a 2 px border in the text colour, keyboard focus as a 2 px outline.
   * The group element itself generates no box (`display: contents`), so the swatches lay out as items of the parent's flex row. The label stays as the accessible name (visually hidden). `size` is ignored. As in every single-value group, pressing
   * the pressed swatch again keeps it pressed.
   * `chips`: no track; the items wrap onto new lines as choice chips (the Button `chip` look) and the pressed chip
   * (`data-pressed`) takes the accent-soft fill, accent text and accent edge. `size="sm"` gives the small chip, and each
   * item's `className` is added. Single and `multiple` both work.
   */
  appearance?: "default" | "swatch" | "chips"
  /** `appearance="swatch"` only: `none` draws no keyboard focus indicator on the swatches. Parity-only: it removes every focus indicator (WCAG 2.4.7), so prefer the default `outline`. */
  focus?: "outline" | "none"
  className?: string
  /** Every item is disabled (natively) and presses are ignored. Default false. */
  disabled?: boolean
  /**
   * `group` (default, Base UI's role) or `toolbar`: the same roving-focus control exposed as a toolbar named by `label`
   * (a page that has always offered a toolbar, such as the HRMS weekly offs).
   */
  role?: "group" | "toolbar"
}

/** One value is always pressed (the default). */
export interface ToggleGroupSingleProps extends ToggleGroupBase {
  multiple?: false
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

/** `multiple`: several items can be pressed, none included; values are `string[]`. */
export interface ToggleGroupMultipleProps extends ToggleGroupBase {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps

/*
 * Segmented control on Base UI ToggleGroup and Toggle (roving focus, arrow keys, Space and Enter, aria-pressed).
 * One value is always pressed (pressing the pressed item does nothing), as a segmented switch behaves.
 * Look: `rounded-pill` track with 4 px padding; the active item reads the optional `--sf-segment-active-bg` (fallback:
 * the surface) with the shadow-1 elevation. P4b-2 optional tokens (fallbacks: the values before P4b-2): the track
 * `--sf-segment-track` (surface-2), the item gap `--sf-toggle-group-gap` (4 px), the resting text `--sf-segment-fg`
 * (fg-muted); pressed text is `fg-strong` (falls back to fg). SuprWorks sets the aio2 mode switch: page-grey track, no
 * gap, fg-subtle at rest.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const {
    items,
    label,
    size = "md",
    appearance = "default",
    className,
    disabled = false,
    role,
    focus = "outline",
  } = props
  const swatch = appearance === "swatch"
  const chips = appearance === "chips"
  const multiple = props.multiple === true
  const [inner, setInner] = useState<string[]>(() => {
    const d = props.defaultValue
    if (Array.isArray(d)) return d
    if (typeof d === "string") return [d]
    return multiple ? [] : items[0] ? [items[0].value] : []
  })
  const given = props.value
  const controlled = given !== undefined
  const current: string[] = controlled
    ? Array.isArray(given)
      ? given
      : [given]
    : inner
  return (
    <BaseToggleGroup
      aria-label={label}
      {...(role ? { role } : {})}
      disabled={disabled}
      multiple={multiple}
      value={current}
      onValueChange={(next) => {
        if (multiple) {
          if (!controlled) setInner(next)
          ;(props as ToggleGroupMultipleProps).onValueChange?.(next)
          return
        }
        const picked = next[0]
        if (picked === undefined || picked === current[0]) return
        if (!controlled) setInner([picked])
        ;(props as ToggleGroupSingleProps).onValueChange?.(picked)
      }}
      className={cn(
        swatch
          ? "contents"
          : chips
            ? "flex flex-wrap items-center gap-2"
            : "rounded-pill inline-flex w-fit items-center gap-[var(--sf-toggle-group-gap,calc(var(--spacing)*1))] bg-[var(--sf-segment-track,var(--sf-surface-2))] p-1",
        className
      )}
    >
      {items.map((item) => (
        <Toggle
          key={item.value}
          value={item.value}
          aria-label={item["aria-label"]}
          {...(swatch && item.title ? { title: item.title } : {})}
          {...(swatch && item.swatch
            ? { style: { "--sf-swatch": item.swatch } as CSSProperties }
            : {})}
          className={
            swatch
              ? cn(
                  "data-[pressed]:border-fg size-7 rounded-full border border-border bg-(--sf-swatch) data-[pressed]:border-2",
                  focus === "none"
                    ? "outline-none"
                    : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  item.className
                )
              : chips
              ? cn(
                  "inline-flex items-center justify-center gap-1.5 px-4 text-xs whitespace-nowrap rounded-[var(--sf-radius-chip,0.5rem)] border [border-color:var(--sf-chip-border,var(--sf-border))]",
                  "bg-[var(--sf-chip-fill,var(--sf-chip))] text-[color:var(--sf-chip-fg,var(--sf-fg-muted))] transition-colors duration-[var(--sf-duration-fast)] outline-none",
                  "hover:bg-[var(--sf-chip-hover,var(--sf-surface-2))] focus-visible:ring-2 focus-visible:ring-ring",
                  "data-[pressed]:[background:var(--sf-selected-bg,var(--sf-accent-soft))] data-[pressed]:text-[color:var(--sf-selected-fg,var(--sf-accent-text))] data-[pressed]:[border-color:var(--sf-selected-border,var(--sf-accent))] data-[pressed]:shadow-[var(--sf-selected-shadow,0_0_#0000)]",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  size === "sm" ? "h-control-sm" : "h-[34px]",
                  item.className
                )
              : cn(
                  "rounded-pill font-control inline-flex items-center justify-center gap-1.5 px-3 whitespace-nowrap text-[color:var(--sf-segment-fg,var(--sf-fg-muted))] transition-colors duration-[var(--sf-duration-fast)] outline-none",
                  "hover:text-fg focus-visible:ring-2 focus-visible:ring-ring",
                  "data-[pressed]:text-[color:var(--sf-selected-fg,var(--sf-fg-strong,var(--sf-fg)))] data-[pressed]:shadow-[var(--sf-selected-shadow,var(--sf-shadow-1))] data-[pressed]:[background:var(--sf-selected-bg,var(--sf-segment-active-bg,var(--sf-surface)))]",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  size === "sm" ? "h-8 text-xs" : "h-control-sm text-sm"
                )
          }
        >
          {swatch ? (
            <span className="sr-only">{item.label}</span>
          ) : (
            <>
              {item.icon ? (
                <span aria-hidden="true" className="inline-flex shrink-0">
                  {item.icon}
                </span>
              ) : null}
              {item.label}
            </>
          )}
        </Toggle>
      ))}
    </BaseToggleGroup>
  )
}
