import {
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
} from "react"

import { cn } from "../lib/cn"
import { materialClass, type Material } from "../lib/material"

/*
 * Theme tokens read here (Atlas fidelity A10, A11, A30). The --sf-card-title-* tokens fall back to the look before
 * round 2, so a theme that does not set them (WebAlly glass) renders exactly as before; the Atlas definition sets the
 * ui-v4 values (Heading in the display face, bold, line-height tight).
 *   --sf-radius-card          card radius (Atlas radius-lg 16 px; WebAlly = --sf-radius-surface)
 *   --sf-border-subtle        solid card border (Atlas border-subtle; WebAlly = --sf-border)
 *   --sf-card-title-size      CardTitle font size    (fallback --sf-text-base; Atlas --sf-text-lg = 18 px)
 *   --sf-card-title-weight    CardTitle font weight  (fallback 600; Atlas 700)
 *   --sf-card-title-leading   CardTitle line height  (fallback 1.375; Atlas 1.04)
 * CardTitle uses --sf-font-display (Atlas Newsreader; WebAlly glass maps the display face to its sans face).
 *
 * P7 (F2e, employee detail): the header and content insets are optional tokens whose fallbacks are the classes they
 * replace (p-4 pb-2 and gap-1 on CardHeader, p-4 pt-2 on CardContent), so Atlas and WebAlly glass are unchanged:
 *   --sf-card-header-padding   CardHeader padding (fallback 16px 16px 8px)
 *   --sf-card-header-gap       CardHeader title to description (fallback 4 px)
 *   --sf-card-content-padding  CardContent padding (fallback 8px 16px 16px)
 *   --sf-card-header-display, --sf-card-header-rows  CardHeader display and grid rows (fallbacks flex, none)
 * SuprWorks sets ui-v1's card.tsx: CardHeader `grid grid-rows-[auto_auto] gap-2 px-6` (two rows even for a lone title,
 * so its 8 px row gap stays under the empty second row) and CardContent `px-6`, no vertical padding (the vertical
 * rhythm came from the Card: `py-6 gap-6` on the default card, none on the surface card). They are arbitrary
 * properties, which Tailwind orders before the utilities, so a consumer's `p-*`, `px-*`, `pt-*`, `gap-*` or display
 * class wins (the display token replaces the `flex` class for that reason).
 */

export type CardVariant = "surface" | "row" | "dashed" | "inset" | "outlined"
export type CardPadding = "none" | "sm" | "md" | "lg"

// Stretched link: the title's anchor (data-card-link) covers the whole card through an overlay; interactive children
// stay above it. Only added with `linked`, so a plain Card is unchanged and this module stays server-safe.
// The lift is written out literally (Tailwind cannot generate a selector built at runtime). It skips children that are
// already positioned (`.absolute`, `.fixed`, `.sticky`) or `.sr-only`, so they keep their position; such a child needs its
// own z-index to stay above the overlay.
const LINKED =
  "relative has-[[data-card-link]:focus-visible]:ring-2 has-[[data-card-link]:focus-visible]:ring-ring " +
  "[&_:is(button,input,select,textarea,a:not([data-card-link])):not(.absolute,.fixed,.sticky,.sr-only)]:relative " +
  "[&_:is(button,input,select,textarea,a:not([data-card-link])):not(.absolute,.fixed,.sticky,.sr-only)]:z-10"
const CARD_LINK =
  "text-inherit no-underline outline-none in-data-[linked=true]:after:absolute in-data-[linked=true]:after:inset-0 after:content-['']"

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  material?: Material
  /** Hover elevation and pointer cursor for clickable cards. */
  interactive?: boolean
  /**
   * SuprWorks surface cards (aio2 ui-v1): no border or shadow, no built-in gap. surface = rounded card on the surface
   * fill; row = list row (smaller radius, soft hover shadow); dashed = add-new card (dashed border); inset = tile
   * inside a card (surface-2 fill); outlined = a plain bordered block (no shadow, no flex layout) whose border, fill and
   * text read the optional tokens `--sf-card-border`, `--sf-card-bg` and `--sf-card-fg`. Without a variant the card is the pack default.
   */
  variant?: CardVariant
  /** Padding for a variant card: sm p-4, md p-5, lg p-6, none. Ignored without a variant. */
  padding?: CardPadding
  /**
   * Opt-in: the card holds a `CardTitle` with `href` or `linkRender` whose link stretches over the whole card. Adds
   * `relative` positioning, the hover elevation, a focus-visible ring and lifts buttons, links and fields inside the
   * card above the overlay.
   */
  linked?: boolean
}

export interface CardClassOptions {
  material?: Material
  interactive?: boolean
  variant?: CardVariant
  padding?: CardPadding
}

const VARIANT: Record<CardVariant, string> = {
  surface: "rounded-card bg-surface text-fg",
  row: "rounded-surface bg-surface text-fg text-left hover:shadow-1 transition-shadow duration-(--sf-duration-fast)",
  dashed:
    "rounded-card bg-surface text-fg text-left border border-dashed border-control hover:shadow-1 transition-shadow duration-(--sf-duration-fast)",
  inset: "rounded-surface bg-surface-2 text-fg",
  outlined:
    "rounded-surface border border-[color:var(--sf-card-border,var(--sf-border-subtle))] bg-[var(--sf-card-bg,var(--sf-surface))] text-[color:var(--sf-card-fg,var(--sf-fg))]",
}
const PADDING: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
}

/**
 * The class string of a card, for plain elements that are styled as cards (the HRMS app and aio2 do this) and for
 * `Card` itself, so both stay identical. With no options it is the pack default card.
 */
export function cardClass({
  material = "solid",
  interactive = false,
  variant,
  padding = "none",
}: CardClassOptions = {}): string {
  if (variant) {
    return cn(
      VARIANT[variant],
      PADDING[padding],
      interactive &&
        "hover:shadow-2 cursor-pointer transition-shadow duration-(--sf-duration-fast)"
    )
  }
  return cn(
    "rounded-card text-fg shadow-1 flex flex-col border",
    materialClass(material),
    // ui-v4 `.ui-v4-card--surface`: a solid card is framed by the decorative divider role. The translucent
    // materials keep the recipe's --sf-mat-border.
    material === "solid" && "border-border-subtle",
    interactive &&
      "hover:shadow-2 cursor-pointer transition-shadow duration-(--sf-duration-fast)"
  )
}

export function Card({
  material = "solid",
  interactive = false,
  variant,
  padding,
  linked = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      data-slot="card"
      data-material={material}
      {...(variant ? { "data-variant": variant } : {})}
      {...(linked ? { "data-linked": "true" } : {})}
      className={cn(
        cardClass({
          material,
          interactive: interactive || linked,
          variant,
          padding,
        }),
        linked && LINKED,
        className
      )}
      {...props}
    />
  )
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "[display:var(--sf-card-header-display,flex)] [grid-template-rows:var(--sf-card-header-rows,none)] flex-col [gap:var(--sf-card-header-gap,calc(var(--spacing)*1))] [padding:var(--sf-card-header-padding,calc(var(--spacing)*4)_calc(var(--spacing)*4)_calc(var(--spacing)*2))]",
        className
      )}
      {...props}
    />
  )
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level so the page outline stays in order (h1 page -> h2 section -> h3 card). Default h3. */
  as?: "h2" | "h3" | "h4"
  /**
   * Makes the title a real link whose overlay stretches over the whole card (use with `<Card linked>`). Marked with
   * `data-card-link`.
   */
  href?: string
  /**
   * The link element an app supplies (`<Link />` from next/link), cloned with the link classes and the title as its
   * children, like NavItem's `render`. Its own `href` is used when `href` is not given.
   */
  linkRender?: ReactElement
}

export function CardTitle({
  as: Tag = "h3",
  href,
  linkRender,
  className,
  children,
  ...props
}: CardTitleProps) {
  let body = children
  if (href !== undefined || linkRender !== undefined) {
    const linkProps = {
      "data-card-link": "",
      className: cn(
        CARD_LINK,
        isValidElement<{ className?: string }>(linkRender) &&
          linkRender.props.className
      ),
      ...(href !== undefined ? { href } : {}),
      children,
    }
    body = isValidElement(linkRender) ? (
      cloneElement(linkRender, linkProps as Record<string, unknown>)
    ) : (
      <a {...linkProps} />
    )
  }
  return (
    <Tag
      data-slot="card-title"
      className={cn(
        "font-display text-fg",
        "text-[length:var(--sf-card-title-size,var(--sf-text-base))] leading-[var(--sf-card-title-leading,1.375)] [font-weight:var(--sf-card-title-weight,600)]",
        className
      )}
      {...props}
    >
      {body}
    </Tag>
  )
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-fg-muted text-sm", className)}
      {...props}
    />
  )
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "[padding:var(--sf-card-content-padding,calc(var(--spacing)*2)_calc(var(--spacing)*4)_calc(var(--spacing)*4))]",
        className
      )}
      {...props}
    />
  )
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center gap-2 border-t p-4", className)}
      {...props}
    />
  )
}
