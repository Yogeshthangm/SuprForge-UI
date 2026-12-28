import {
  cloneElement,
  isValidElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/cn"
import { SEL_CTA_CURRENT } from "../lib/selected-cta"

export interface NavItemProps {
  href?: string
  /** Optional: without it no icon slot is rendered (a text-only row). */
  icon?: ReactNode
  label: string
  /** The current page: sets `aria-current="page"` and the active fill. */
  active?: boolean
  collapsed?: boolean
  /**
   * `row` = the dual-sidebar panel link: a 40 px row, 14 px text, the current page as a pill in the page grey (`bg-bg`),
   * hover `--sf-hover`. `default` is the rail / sidebar entry.
   *
   * Atlas Glass opt-ins, each with its own literal geometry (spacing-scale and pixel classes, not density-scaled): `rail` = the 40 px circle (`collapsed`) or
   * the full-width 36 px row (expanded), whose 40 px icon tile and 14 / 21 px label are always rendered; a collapsed
   * label is hidden through `--sf-nav-label-display` (default `none`; set it to `inline` to show it at a breakpoint), the
   * item carries `data-collapsed`, and there is no native `title`. `submenu` = a text row, 36 px minimum, 14 / 18.2 px,
   * no icon slot. `pill` = a 36 px minimum round pill, 13 px, no line height, not positioned, a bare 16 px icon.
   *
   * `unstyled` (opt-in, like Button `variant="unstyled"`): NavItem behaviour with no kit class at all, not even a focus
   * indicator; the caller's `className` (merged with the `render` element's own) is the whole look, so the caller also
   * draws the focus indicator and the current page (`aria-[current=page]:`, `data-[collapsed]:`). The icon and the
   * badge are rendered exactly as passed, with no wrapper (pass an `aria-hidden` icon); the label is a bare `<span>`.
   * Collapsed: no label, `aria-label` = label and `data-collapsed`, no native `title` (wrap it in the kit `Tooltip`)
   * and no badge or badge dot. `selected`, `hover` and `focus` have no effect.
   */
  size?: "default" | "row" | "rail" | "submenu" | "pill" | "unstyled"
  /** `cta`: the current page takes the CTA fill, shadow and text colour (instead of the accent tint or `bg-bg`). */
  selected?: "cta"
  /** Hover fill of an inactive item: `tint` (6 % of the text colour) or `surface` (surface-2). Default: the size's own. */
  hover?: "tint" | "surface"
  /**
   * `outline`: a 2 px outline offset 2 px in the ring colour instead of the 2 px ring. `none`: parity-only, for a source
   * that draws no keyboard focus indicator; it removes EVERY focus indicator (WCAG 2.4.7), so prefer the default.
   * `size="unstyled"` ignores it (it draws no indicator of its own).
   */
  focus?: "ring" | "outline" | "none"
  badge?: ReactNode
  /** `size="unstyled"` only: classes for the label `<span>`. Undefined = the bare span. Other sizes ignore it. */
  labelClassName?: string
  onClick?: () => void
  className?: string
  /**
   * Render this element instead of the `<a>` / `<button>` (a router link: `render={<Link href="/x" />}`). Its props, class and
   * click handler are merged with the NavItem's; its own children are replaced by the label body. Takes precedence over `href`.
   */
  render?: ReactElement
}

/*
 * Theme tokens read here (Atlas fidelity A17, A18; ui-v4 `.ui-v4-link--variant-nav`).
 *   row        height --sf-control-h-md (Atlas 40 px, WebAlly 36 px), padding 0 12 px, radius --sf-radius-nav (Atlas
 *              radius-sm 6 px, WebAlly = --sf-radius-control), text --sf-control-text at line-height 1.5 (Atlas 16 px,
 *              WebAlly 13 px), weight 500
 *   resting    --sf-nav-fg (fallback --sf-fg-muted; Atlas --sf-fg = fg-primary); hover fill --sf-chip (WebAlly
 *              = --sf-surface-2)
 *   current    the skin's selected item (--sf-selected-bg, -fg, -shadow), else --sf-nav-active-bg (fallback --sf-accent-soft; Atlas --sf-chip = chip-bg) with --sf-accent-text. ui-v4
 *              paints the raw accent on chip-bg (2.16:1 in dark); the AA accent-text token keeps the source's accent
 *              colour role at >= 4.5:1 in both modes.
 *   size row   weight: the optional --sf-nav-row-weight (P4b-2; fallback 500, SuprWorks 400 as the aio2 panel link)
 */

const HOVER = {
  tint: "hover:bg-[color-mix(in_oklab,var(--sf-fg)_6%,transparent)] hover:text-fg",
  surface: "hover:bg-surface-2 hover:text-fg",
} as const
const FOCUS_OUTLINE =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--sf-ring)"
const FOCUS_RING = "focus-visible:ring-2 focus-visible:ring-ring"
const ACTIVE_DEFAULT =
  "text-[color:var(--sf-selected-fg,var(--sf-accent-text))] [background:var(--sf-selected-bg,var(--sf-nav-active-bg,var(--sf-accent-soft)))] shadow-[var(--sf-selected-shadow,0_0_#0000)]"
const NAV_FG = "text-[color:var(--sf-nav-fg,var(--sf-fg-muted))]"
const ROW_BASE =
  "group relative flex h-10 w-full items-center gap-3 rounded-[var(--sf-radius-nav-row,0.75rem)] px-3 text-[14px] leading-normal [font-weight:var(--sf-nav-row-weight,500)] transition-colors duration-[var(--sf-duration-fast)] outline-none"
const DEFAULT_BASE =
  "group rounded-nav relative flex items-center gap-3 text-[length:var(--sf-control-text)] leading-normal font-medium transition-colors duration-[var(--sf-duration-fast)] outline-none"
/** The Atlas Glass sizes: their own literal class lists (the focus classes are added by the component). */
const RAIL_BASE =
  "group relative inline-flex items-center transition-colors duration-[var(--sf-duration-fast)]"
const RAIL_COLLAPSED = "size-[40px] justify-center rounded-full gap-[8px] p-0"
const RAIL_EXPANDED =
  "w-full h-[36px] rounded-[var(--sf-radius-surface)] px-[8px] gap-[8px] justify-start"
const SUBMENU_BASE =
  "group flex min-h-[36px] items-center rounded-[var(--sf-radius-surface)] px-[8px] py-[4px] text-[14px] leading-[18.2px] font-medium transition-colors duration-[var(--sf-duration-fast)]"
const PILL_BASE =
  "group inline-flex min-h-9 items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium leading-none whitespace-nowrap transition-colors duration-150"

/**
 * Rail / sidebar entry. Link when `href`, button otherwise; collapsed shows the icon only and keeps the name as aria-label
 * + title (`rail` and `unstyled`: aria-label + `data-collapsed`, no title).
 */
export function NavItem({
  href,
  icon,
  label,
  active,
  collapsed,
  size = "default",
  selected,
  hover,
  focus,
  badge,
  labelClassName,
  onClick,
  className,
  render,
}: NavItemProps) {
  const row = size === "row" && !collapsed
  const rail = size === "rail"
  const submenu = size === "submenu"
  const pill = size === "pill"
  // unstyled: no kit class and no wrapper; the caller's className (and the render element's) is the whole look.
  const unstyled = size === "unstyled"
  const own = rail || submenu || pill
  const cta = selected === "cta"
  const outline = focus === "outline"
  // The outline option replaces the 2 px ring and the `outline-none` that goes with it (never both).
  const none = focus === "none"
  // `none` keeps `outline-none` and adds no ring or outline.
  const focusClass = outline ? FOCUS_OUTLINE : none ? "" : FOCUS_RING
  const noOutline = (base: string) =>
    outline ? base.replace(/ outline-none$/, "") : base
  const cls = own
    ? cn(
        rail ? RAIL_BASE : submenu ? SUBMENU_BASE : PILL_BASE,
        // Without the outline option an own-size item keeps the library's ring and no outline.
        outline
          ? FOCUS_OUTLINE
          : none
            ? "outline-none"
            : "outline-none focus-visible:ring-2 focus-visible:ring-ring",
        rail && (collapsed ? RAIL_COLLAPSED : RAIL_EXPANDED),
        active
          ? cta
            ? SEL_CTA_CURRENT
            : ACTIVE_DEFAULT
          : cn(
              "text-fg-muted",
              hover ? HOVER[hover] : "hover:bg-chip hover:text-fg"
            ),
        className
      )
    : row
      ? cn(
          noOutline(ROW_BASE),
          focusClass,
          active
            ? cta
              ? SEL_CTA_CURRENT
              : "bg-bg text-fg"
            : hover
              ? cn(HOVER[hover], NAV_FG)
              : "hover:text-fg text-[color:var(--sf-nav-fg,var(--sf-fg-muted))] hover:bg-[var(--sf-hover,var(--sf-surface-2))]",
          className
        )
      : cn(
          noOutline(DEFAULT_BASE),
          focusClass,
          collapsed ? "size-10 justify-center" : "h-control-md px-3",
          active
            ? cta
              ? SEL_CTA_CURRENT
              : ACTIVE_DEFAULT
            : hover
              ? cn(HOVER[hover], NAV_FG)
              : "hover:bg-chip hover:text-fg text-[color:var(--sf-nav-fg,var(--sf-fg-muted))]",
          className
        )
  const itemClass = unstyled ? cn(className) : cls
  const body = unstyled ? (
    <>
      {icon}
      {collapsed ? null : <span className={labelClassName}>{label}</span>}
      {collapsed ? null : badge}
    </>
  ) : (
    <>
      {icon != null && !submenu ? (
        <span
          aria-hidden
          className={
            rail
              ? "grid size-10 shrink-0 place-items-center rounded-full"
              : pill
                ? "inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
                : "inline-flex size-5 shrink-0 items-center justify-center [&>svg]:size-[18px]"
          }
        >
          {icon}
        </span>
      ) : null}
      {rail ? (
        <span className="text-[14px] leading-[21px] font-medium whitespace-nowrap group-data-[collapsed]:[display:var(--sf-nav-label-display,none)]">
          {label}
        </span>
      ) : submenu || pill ? (
        <span>{label}</span>
      ) : collapsed ? null : (
        <span className="truncate">{label}</span>
      )}
      {badge != null && !collapsed ? (
        <span className="rounded-pill bg-surface-3 text-fg-muted ml-auto px-1.5 text-xs">
          {badge}
        </span>
      ) : null}
      {badge != null && collapsed ? (
        <span
          aria-hidden
          className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent"
        />
      ) : null}
    </>
  )
  const a11y = {
    ...(collapsed
      ? rail || unstyled
        ? { "aria-label": label, "data-collapsed": "" }
        : { "aria-label": label, title: label }
      : {}),
    ...(active ? { "aria-current": "page" as const } : {}),
  }
  // `render`: the element is cloned with the NavItem classes, a11y attributes and body. Its own children are REPLACED by
  // the label body (icon, label, badge). `onClick` is added only when a handler exists, so a server component can pass
  // `<Link href />` without handing a function to a client component.
  if (
    isValidElement<{
      className?: string
      onClick?: (e: MouseEvent<HTMLElement>) => void
    }>(render)
  ) {
    const own = render.props.onClick
    const merged =
      own || onClick
        ? {
            onClick: (event: MouseEvent<HTMLElement>) => {
              own?.(event)
              onClick?.()
            },
          }
        : {}
    return cloneElement(render, {
      ...a11y,
      "data-slot": "nav-item",
      className: cn(itemClass, render.props.className),
      ...merged,
      children: body,
    } as Record<string, unknown>)
  }
  return href ? (
    <a
      href={href}
      onClick={onClick}
      className={itemClass}
      data-slot="nav-item"
      {...a11y}
    >
      {body}
    </a>
  ) : (
    <button
      type="button"
      onClick={onClick}
      className={itemClass}
      data-slot="nav-item"
      {...a11y}
    >
      {body}
    </button>
  )
}
