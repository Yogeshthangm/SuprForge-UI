"use client"
import { Tabs as BaseTabs } from "@base-ui/react/tabs"
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react"

import { cn } from "../lib/cn"
import { SEL_CTA_DATA_ACTIVE } from "../lib/selected-cta"

export interface TabItem {
  value: string
  label: ReactNode
  content?: ReactNode
  /** A node (a count) or a dot: `{ dot: true, pulse?, label? }`. The dot is decorative; `label` is its screen reader text. */
  badge?: ReactNode | TabBadgeDot
  /**
   * Link tabs (sub-navigation): when any item has `href` or `render`, the whole control is a `<nav>` of links, not a
   * `tablist`. The item whose `value` equals `value` is the current page (`aria-current="page"`); there are no panels,
   * so `content` is ignored.
   */
  href?: string
  /** Link tabs: render this element (a router `<Link href />`) as the link; it gets the tab classes, `aria-current` and the label. */
  render?: ReactElement
}

export interface TabBadgeDot {
  dot: true
  /** Pulse the dot (motion-safe only: static under reduced motion). */
  pulse?: boolean
  /** Visually hidden text that names what the dot means (for example "new activity"). */
  label?: string
}

function isDot(badge: unknown): badge is TabBadgeDot {
  return (
    typeof badge === "object" &&
    badge !== null &&
    !isValidElement(badge) &&
    (badge as TabBadgeDot).dot === true
  )
}

export interface TabsProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  items: TabItem[]
  /**
   * `chip`: no track; the tabs wrap onto new lines as choice chips (the Button `chip` look), the selected one in the
   * accent-soft fill with accent text and edge. `size="sm"` is the small chip; other sizes give the 34 px chip.
   */
  variant?: "line" | "pill" | "chip"
  /**
   * Pill only (P6). `sm`: the compact track of ui-v1's stock tabs (shadcn TabsList `h-9 p-[3px]`, trigger
   * `h-[calc(100%-1px)]`): a 36 px track with a 3 px inset and 29 px tabs, in the pill look (text, colours, active fill).
   * Default `md`: the control-sm tabs on a 4 px inset. `xs` (Atlas Glass): auto-height tabs, 14 / 6 px padding, 12 px
   * semibold text on a 4 px inset. Line tabs ignore it.
   */
  size?: "md" | "sm" | "xs"
  /** Pill only. `cta`: the active tab takes the CTA fill, shadow and text colour (instead of the segment fill and shadow). */
  selected?: "cta"
  /** Pill only. `halo`: a 3 px halo in the ring colour instead of the 2 px ring on keyboard focus. */
  focus?: "ring" | "halo"
  /** Arrow keys (and Home / End) select the tab they focus, as the Atlas Glass original does. Default: they only move focus and Enter or Space selects. */
  activateOnFocus?: boolean
  /** Triggers share the width equally and the list fills its container (a sidebar Pages/Chats switch). */
  fullWidth?: boolean
  /**
   * The id of a tabpanel the app renders itself, outside this Tabs (header and panel in different containers). Every tab
   * gets `aria-controls={panelId}` and the id `${panelId}-tab-${value}`, so the panel can set
   * `aria-labelledby` to the selected tab's id. Not for panels rendered through `items[].content`.
   */
  panelId?: string
  className?: string
  listClassName?: string
  "aria-label"?: string
}

/*
 * Theme tokens read here (Atlas fidelity A08). The --sf-tab* tokens fall back to the look before round 2, so a theme
 * that does not set them renders as before; the Atlas definition sets the ui-v4 `.ui-v4-tabs__list--line` values.
 *   line list      --sf-tabs-gap (fallback 1 spacing step = 4 px; Atlas 4 steps = 16 px), border --sf-border-subtle
 *   line trigger   --sf-tab-h (fallback --sf-control-h-sm; Atlas auto), --sf-tab-px (3 steps; Atlas 1 = 4 px),
 *                  --sf-tab-py (0; Atlas 2 steps = 8 px) — Atlas: 8 + 21 + 8 + 2 px underline = 39 px
 *   skin           --sf-selected-bg, -fg, -shadow, -border: the active tab in every variant (a theme that sets none keeps
 *                  the underline, the segment fill and the accent-soft chip); --sf-tab-radius (0), --sf-tab-line (2px
 *                  underline), --sf-tabs-line (1px rule under the list), --sf-tabs-pad (0)
 *   both           weight --sf-weight-control (Atlas 600, WebAlly 500), 14 px text at line-height 1.5
 *   pill (P4b-2)   optional tokens, each falling back to the value before P4b-2: track --sf-segment-track (surface-2),
 *                  text size --sf-tabs-pill-text (text-sm), resting colour --sf-segment-fg (fg-muted); the active tab
 *                  reads --sf-segment-active-bg (surface) and fg-strong (fg). SuprWorks sets the aio2 segment tabs:
 *                  a grey page track (light and dark), 12 px text, fg-subtle at rest, an inverted active tab in dark.
 */
const LINE_TRIGGER =
  "h-[var(--sf-tab-h,var(--sf-control-h-sm))] px-[var(--sf-tab-px,calc(var(--spacing)*3))] py-[var(--sf-tab-py,0px)] -mb-px rounded-[var(--sf-tab-radius,0px)] border-b-[length:var(--sf-tab-line,2px)] border-transparent data-[active]:border-accent data-[active]:[background:var(--sf-selected-bg,transparent)] data-[active]:text-[color:var(--sf-selected-fg,var(--sf-fg))] data-[active]:shadow-[var(--sf-selected-shadow,0_0_#0000)]"
const TRIGGER_TYPE = {
  line: "font-control text-fg-muted inline-flex items-center text-sm leading-normal",
  chip: "font-control text-[color:var(--sf-chip-fg,var(--sf-fg-muted))] inline-flex items-center justify-center gap-1.5 text-xs whitespace-nowrap rounded-[var(--sf-radius-chip,0.5rem)] border [border-color:var(--sf-chip-border,var(--sf-border))] bg-[var(--sf-chip-fill,var(--sf-chip))] px-4 hover:bg-[var(--sf-chip-hover,var(--sf-surface-2))] data-[active]:[background:var(--sf-selected-bg,var(--sf-accent-soft))] data-[active]:text-[color:var(--sf-selected-fg,var(--sf-accent-text))] data-[active]:[border-color:var(--sf-selected-border,var(--sf-accent))] data-[active]:shadow-[var(--sf-selected-shadow,0_0_#0000)]",
  pill: "font-control text-[color:var(--sf-segment-fg,var(--sf-fg-muted))] inline-flex items-center text-[length:var(--sf-tabs-pill-text,var(--sf-text-sm))] leading-normal",
} as const
const PILL_TRIGGER =
  "rounded-pill data-[active]:[background:var(--sf-selected-bg,var(--sf-segment-active-bg,var(--sf-surface)))] data-[active]:text-[color:var(--sf-selected-fg,var(--sf-fg-strong,var(--sf-fg)))] data-[active]:shadow-[var(--sf-selected-shadow,var(--sf-shadow-1))] px-3"
/** `size="xs"`: its own type (the colour only; size, weight and line height are in XS_TAB) and its tab geometry. */
const XS_TYPE =
  "text-[color:var(--sf-segment-fg,var(--sf-fg-muted))] inline-flex items-center"
const XS_TAB = "h-auto px-3.5 py-1.5 text-[12px] leading-[18px] font-semibold"
const FOCUS_HALO = "focus-visible:[box-shadow:0_0_0_3px_var(--sf-ring)]"
/** With the halo, a focused selected tab shows the halo alone: the CTA shadow applies only without keyboard focus. */
const SEL_CTA_HALO = SEL_CTA_DATA_ACTIVE.replace(
  "data-[active]:shadow-(--sf-cta-shadow-hover)",
  "data-[active]:not-focus-visible:shadow-(--sf-cta-shadow-hover)"
)
/** Pill track inset and tab height per size (P6 `sm` = ui-v1's stock 36 px tabs list; classes chosen, never merged). */
const PILL_SIZE = {
  md: { list: "p-1", tab: "h-control-sm" },
  xs: { list: "p-1", tab: XS_TAB },
  sm: { list: "h-9 p-[3px]", tab: "h-[calc(100%-1px)]" },
} as const

/** Badge or dot markup shared by tab buttons and link tabs. */
function TabBadge({ badge }: { badge: ReactNode | TabBadgeDot }) {
  return (
    <>
      {badge != null ? " " : null}
      {isDot(badge) ? (
        <>
          <span
            data-badge-dot
            aria-hidden="true"
            {...(badge.pulse ? { "data-pulse": "true" } : {})}
            className={cn(
              "ms-2 size-2 rounded-full bg-accent",
              badge.pulse && "motion-safe:animate-pulse"
            )}
          />
          {badge.label ? <span className="sr-only">{badge.label}</span> : null}
        </>
      ) : badge != null ? (
        <span className="rounded-pill bg-accent-soft text-accent-text ms-2 px-1.5 text-xs">
          {badge}
        </span>
      ) : null}
    </>
  )
}

/** Tabs on direct Base UI Tabs (roving focus, arrow keys, aria-selected). Look comes from tokens only. */
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  items,
  variant = "line",
  size = "md",
  selected,
  focus,
  fullWidth = false,
  activateOnFocus,
  panelId,
  className,
  listClassName,
  ...rest
}: TabsProps) {
  const pill = PILL_SIZE[size]
  const xs = size === "xs"
  const chip = variant === "chip"
  const chipSize = size === "sm" ? "h-control-sm" : "h-[34px]"
  const asLinks = items.some((i) => i.href !== undefined || i.render)
  if (asLinks) {
    // Sub-navigation: a nav of links (no tablist, no panels); the current one carries aria-current="page".
    const current = value ?? defaultValue
    // The current link carries data-active next to aria-current, so the written-out data-[active] classes apply.
    const trigger =
      variant === "line"
        ? cn(TRIGGER_TYPE.line, LINE_TRIGGER)
        : chip
          ? cn(TRIGGER_TYPE.chip, chipSize)
          : cn(TRIGGER_TYPE.pill, PILL_TRIGGER, pill.tab)
    return (
      <nav aria-label={rest["aria-label"]} className={cn(className)}>
        <ul
          className={cn(
            "flex items-center",
            chip
              ? "flex-wrap gap-2"
              : variant === "line"
                ? "border-border-subtle gap-[var(--sf-tabs-gap,calc(var(--spacing)*1))] overflow-x-auto overflow-y-hidden p-[var(--sf-tabs-pad,0px)] border-b-[length:var(--sf-tabs-line,1px)]"
                : cn("rounded-pill w-fit gap-1 bg-[var(--sf-segment-track,var(--sf-surface-2))]", pill.list),
            fullWidth && "w-full",
            listClassName
          )}
        >
          {items.map((item) => {
            const cls = cn(
              trigger,
              "transition-colors duration-[var(--sf-duration-fast)] outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring",
              fullWidth && "flex-1 justify-center"
            )
            const props = {
              className: cls,
              ...(item.value === current
                ? { "aria-current": "page" as const, "data-active": "" }
                : {}),
            }
            const body = (
              <>
                {item.label}
                {item.badge != null ? <TabBadge badge={item.badge} /> : null}
              </>
            )
            return (
              <li key={item.value} className={fullWidth ? "flex flex-1" : undefined}>
                {item.render && isValidElement<{ className?: string }>(item.render) ? (
                  cloneElement(item.render, {
                    ...props,
                    ...(item.href !== undefined ? { href: item.href } : {}),
                    className: cn(cls, item.render.props.className),
                    children: body,
                  } as Record<string, unknown>)
                ) : (
                  <a href={item.href} {...props}>
                    {body}
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
    )
  }
  // The pill trigger's own classes. xs drops px-3 (its tab sets the padding); cta replaces the segment fill and shadow.
  const pillTrigger = cn(
    pill.tab,
    selected === "cta"
      ? cn(
          "rounded-pill",
          !xs && "px-3",
          focus === "halo" ? SEL_CTA_HALO : SEL_CTA_DATA_ACTIVE
        )
      : xs
        ? PILL_TRIGGER.replace("px-3", "")
        : PILL_TRIGGER
  )
  return (
    <BaseTabs.Root
      {...(value !== undefined ? { value } : {})}
      defaultValue={defaultValue ?? items[0]?.value}
      {...(onValueChange
        ? {
            // Base UI reports null when no tab is selected (all removed): there is no value to report.
            onValueChange: (v: unknown) => {
              if (v != null) onValueChange(String(v))
            },
          }
        : {})}
      className={cn("flex flex-col gap-3", className)}
    >
      <BaseTabs.List
        aria-label={rest["aria-label"]}
        {...(activateOnFocus ? { activateOnFocus: true } : {})}
        className={cn(
          variant === "pill" && xs ? "flex items-center" : "relative flex items-center",
          chip
            ? "flex-wrap gap-2"
            : variant === "line"
            ? "border-border-subtle gap-[var(--sf-tabs-gap,calc(var(--spacing)*1))] overflow-x-auto overflow-y-hidden p-[var(--sf-tabs-pad,0px)] border-b-[length:var(--sf-tabs-line,1px)]"
            : cn(
                "rounded-pill gap-1 bg-[var(--sf-segment-track,var(--sf-surface-2))]",
                pill.list
              ),
          fullWidth ? "w-full" : variant === "pill" && "w-fit",
          listClassName
        )}
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            {...(panelId
              ? {
                  id: `${panelId}-tab-${item.value}`,
                  "aria-controls": panelId,
                }
              : {})}
            className={cn(
              variant === "pill" && xs ? XS_TYPE : TRIGGER_TYPE[variant],
              "transition-colors duration-[var(--sf-duration-fast)] outline-none",
              variant === "pill" && focus === "halo"
                ? cn("hover:text-fg", FOCUS_HALO)
                : "hover:text-fg focus-visible:ring-2 focus-visible:ring-ring",
              fullWidth && "flex-1 justify-center",
              variant === "line" ? LINE_TRIGGER : chip ? chipSize : pillTrigger
            )}
          >
            {item.label}
            {/* The space keeps the accessible name "Activity 4", not "Activity4"; a flex container does not render it. */}
            {item.badge != null ? " " : null}
            {isDot(item.badge) ? (
              <>
                <span
                  data-badge-dot
                  aria-hidden="true"
                  {...(item.badge.pulse ? { "data-pulse": "true" } : {})}
                  className={cn(
                    "ms-2 size-2 rounded-full bg-accent",
                    item.badge.pulse && "motion-safe:animate-pulse"
                  )}
                />
                {item.badge.label ? (
                  <span className="sr-only">{item.badge.label}</span>
                ) : null}
              </>
            ) : item.badge != null ? (
              <span className="rounded-pill bg-accent-soft text-accent-text ms-2 px-1.5 text-xs">
                {item.badge}
              </span>
            ) : null}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
      {items.map((item) =>
        item.content !== undefined ? (
          <BaseTabs.Panel
            key={item.value}
            value={item.value}
            className="outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.content}
          </BaseTabs.Panel>
        ) : null
      )}
    </BaseTabs.Root>
  )
}
