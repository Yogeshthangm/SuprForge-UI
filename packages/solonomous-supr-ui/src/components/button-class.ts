// No "use client": server components call `buttonClass()` to style links as buttons, so this module stays free of hooks.
import { cn } from "../lib/cn"
import {
  SEL_CTA_ACTIVE,
  SEL_CTA_CURRENT,
  SEL_CTA_PRESSED,
} from "../lib/selected-cta"

/**
 * `cta` is the WebAlly glass call-to-action (gradient fill, glass shadow, control backdrop) read from the
 * `--sf-cta-*` tokens; themes without a CTA treatment map those tokens to the accent, so it is a primary button there.
 */
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "outline"
  | "danger"
  // Playzport: danger text and edge on a transparent fill, danger-soft hover.
  | "danger-outline"
  | "cta"
  // SuprWorks variants (unit C1), rebuilt on tokens; shades that only SuprWorks sets are optional tokens with a role fallback.
  | "soft"
  | "destructive-soft"
  | "inverse"
  | "surface"
  | "chip"
  | "segment"
  | "nav"
  | "rail"
  | "link"
  // Atlas Glass opt-in: Base UI button behaviour with no visual classes at all (the caller's className is the whole look).
  | "unstyled"
/** `rail` = the 44 px square of a dual-sidebar rail item (icon-only: pair it with IconButton). */
export type ButtonSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "rail"
  // Atlas Glass opt-ins. `compact` = 32 px high, 14 px side padding (token `--sf-button-px`), 6 px gap, 13 px text,
  // density-independent. `landing` = 36 px, 16 px, 6 px gap, 14 px text, weight 500 for every variant (also `cta`).
  // `none` = no height, padding, gap or font size from the size, and no variant geometry: the caller supplies them.
  | "compact"
  | "landing"
  | "none"
/**
 * `inline` (default) = the button's own inline-flex, centred, one-line geometry. `row` = a list row rendered as a button
 * or link (sessions, matches, recent threads): block flex, full width, normal leading, start-aligned, wrapping, height auto.
 * `bare` (P4b-2) = the aio2 list row (its ghost Button reset to a bare clickable box): full-width inline-flex, no height,
 * padding, radius or hover fill, a 16 px gap, centred items, normal leading, wrapping; it dims to 80 % on hover. The
 * variant still gives the colour and the size the font size.
 */
export type ButtonLayout = "inline" | "row" | "bare"
/** `accent` (default) or `muted` grey: the `link` variant's colour (aio2 card links such as "All sessions"). */
export type ButtonTone = "accent" | "muted"
/**
 * P6: `wide` = the md size (also the size of a button without one) with 20 px side padding instead of 16, ui-v1's
 * default pill button (`h-10 px-5`, the HRMS app). An opt-in, not a theme token: apps matched to aio2's md buttons keep
 * 16 px. Other sizes, the variant geometries (chip, segment, nav, link), rows, bare rows and icon buttons ignore it.
 */
export type ButtonPadding = "default" | "wide"
export interface ButtonClassOptions {
  layout?: ButtonLayout
  /** Only the `link` variant reads it. */
  tone?: ButtonTone
  /** Only the md size reads it. */
  padding?: ButtonPadding
  /** Only the `cta` variant reads it: no border, except a 1 px `ButtonText` border in forced colours. */
  borderless?: boolean
  /** Drops `shrink-0` from the inline layout, so a long label can shrink and ellipsize. */
  shrink?: boolean
  /** `cta`: the selected look (`data-active`, `aria-pressed`, `aria-current=page`) is the CTA fill (SEL-CTA). */
  selected?: "cta"
  /** `variant="chip"`: the pressed state (`aria-pressed` styled): accent-soft fill, accent text and accent edge. */
  pressed?: boolean
}
/** `pill` = fully round, `rounded` = a soft rectangle (radius-lg). Without it each variant keeps its own default shape. */
export type ButtonShape = "pill" | "rounded"

/*
 * Atlas fidelity (A01, A02) reads theme tokens, each with the pre-token V1 value as its fallback, so a theme that does
 * not define a token renders exactly as before. Atlas (ui-v4 `.ui-v4-button`): pill radius, 40 px md, 16 px semibold
 * control text, line-height tight 1.04, no shadow. WebAlly glass aliases the same tokens to its own look (radius-control,
 * 13 px, 500, shadow-1), so it does not change.
 *
 * Secondary (A02, ui-v4 `--subtle --neutral`): chip fill, no visible edge, hover fill border-default. The 1 px edge is
 * `--sf-border-subtle`: in Atlas that is the chip colour itself (ui-v4 chip-bg and border-subtle are both ink-200 light /
 * ink-800 dark), so the edge disappears into the fill exactly like ui-v4's transparent border; WebAlly aliases
 * border-subtle to its border, so its secondary keeps the edge it had. On hover fill and edge are both border-default
 * (uniform in Atlas); a theme can set `--sf-button-secondary-hover` to keep a different hover fill.
 */
const SHADOW = "shadow-[var(--sf-button-shadow,var(--sf-shadow-1))]"
/*
 * Outline and ghost keep the surface-2 hover. ui-v4 hovers them on chip-bg, but in Atlas dark chip-bg is ink-800, the
 * same colour as the cards and the V1 sidebar, so the hover would disappear (measured in the flat app); not part of A01.
 */
const STEP_HOVER = "hover:bg-surface-2"

/**
 * The brand fill: the theme decides what it is (`--sf-fill*`, base.css `bg-fill`). WebAlly glass sets its glass; a theme
 * that sets nothing gets the flat accent.
 */
const FILL =
  "bg-fill text-on-fill hover:bg-fill-hover hover:text-on-fill-hover shadow-[var(--sf-fill-shadow,var(--sf-button-shadow,var(--sf-shadow-1)))] " +
  "[-webkit-backdrop-filter:var(--sf-fill-backdrop,none)] [backdrop-filter:var(--sf-fill-backdrop,none)]"

const VARIANT: Record<ButtonVariant, string> = {
  primary: FILL,
  secondary:
    "bg-[var(--sf-chip,var(--sf-surface-2))] text-fg border [border-color:var(--sf-border-subtle,var(--sf-border))] " +
    "hover:bg-[var(--sf-button-secondary-hover,var(--sf-border))] hover:[border-color:var(--sf-border)]",
  ghost: `bg-transparent text-fg ${STEP_HOVER}`,
  outline: `bg-[var(--sf-outline-bg,transparent)] shadow-[var(--sf-outline-shadow,0_0_#0000)] text-fg border border-border ${STEP_HOVER}`,
  danger: `bg-danger text-on-danger hover:opacity-90 ${SHADOW}`,
  "danger-outline":
    "bg-transparent text-danger-text border border-danger hover:bg-[var(--sf-danger-soft)]",
  soft: "bg-[var(--sf-accent-soft)] text-accent-text hover:bg-[var(--sf-accent-soft-hover,var(--sf-accent-soft))]",
  "destructive-soft":
    "bg-[var(--sf-danger-soft)] text-danger-text hover:bg-[var(--sf-danger-soft-hover,var(--sf-danger-soft))]",
  inverse:
    "bg-[var(--sf-inverse,var(--sf-fg))] text-[color:var(--sf-on-inverse,var(--sf-bg))] hover:opacity-90",
  // P4b-2: the surface border width, the chip's border, fill and backdrop and the segment's resting colour are optional
  // tokens (fallbacks: the values before P4b-2); SuprWorks sets the aio2 look (no surface border, #E2E2E2 chip edge, 90 %
  // chip fill with an 8 px blur, fg-subtle segment).
  surface:
    "bg-surface text-fg border-[length:var(--sf-button-surface-border-width,1px)] border-border hover:bg-[var(--sf-hover,var(--sf-surface-2))]",
  chip:
    "bg-[var(--sf-chip-fill,var(--sf-chip))] text-[color:var(--sf-chip-fg,var(--sf-fg-muted))] border [border-color:var(--sf-chip-border,var(--sf-border))] " +
    "[-webkit-backdrop-filter:var(--sf-chip-backdrop,none)] [backdrop-filter:var(--sf-chip-backdrop,none)] " +
    "hover:bg-[var(--sf-chip-hover,var(--sf-surface-2))]",
  segment:
    "bg-transparent text-[color:var(--sf-segment-fg,var(--sf-fg-muted))] hover:text-[color:var(--sf-fg-strong,var(--sf-fg))] " +
    "aria-pressed:[background:var(--sf-selected-bg,var(--sf-segment-active-bg,var(--sf-surface)))] aria-pressed:text-[color:var(--sf-selected-fg,var(--sf-fg-strong,var(--sf-fg)))] aria-pressed:shadow-[var(--sf-selected-shadow,var(--sf-shadow-1))] " +
    "aria-[current=page]:[background:var(--sf-selected-bg,var(--sf-segment-active-bg,var(--sf-surface)))] aria-[current=page]:text-[color:var(--sf-selected-fg,var(--sf-fg-strong,var(--sf-fg)))] aria-[current=page]:shadow-[var(--sf-selected-shadow,var(--sf-shadow-1))] " +
    "data-[active=true]:[background:var(--sf-selected-bg,var(--sf-segment-active-bg,var(--sf-surface)))] data-[active=true]:text-[color:var(--sf-selected-fg,var(--sf-fg-strong,var(--sf-fg)))] data-[active=true]:shadow-[var(--sf-selected-shadow,var(--sf-shadow-1))]",
  nav:
    "justify-start text-left text-fg-muted hover:bg-[var(--sf-nav-hover-bg,var(--sf-hover,var(--sf-surface-2)))] " +
    "hover:text-fg aria-[current=page]:[background:var(--sf-selected-bg,var(--sf-surface))] aria-[current=page]:text-[color:var(--sf-selected-fg,var(--sf-fg))] aria-[current=page]:shadow-[var(--sf-selected-shadow,0_0_transparent)] data-[active=true]:[background:var(--sf-selected-bg,var(--sf-surface))] data-[active=true]:text-[color:var(--sf-selected-fg,var(--sf-fg))] data-[active=true]:shadow-[var(--sf-selected-shadow,0_0_transparent)]",
  // P4b-2: the current item's fill is the optional --sf-rail-active-bg (fallback: the accent tint it was).
  rail:
    "bg-transparent text-fg-muted hover:bg-nav-hover-bg hover:text-fg " +
    "aria-[current=page]:[background:var(--sf-selected-bg,var(--sf-rail-active-bg,var(--sf-accent-tint,var(--sf-accent-soft))))] aria-[current=page]:text-[color:var(--sf-selected-fg,var(--sf-accent-text))] aria-[current=page]:shadow-[var(--sf-selected-shadow,0_0_transparent)] " +
    "data-[active=true]:[background:var(--sf-selected-bg,var(--sf-rail-active-bg,var(--sf-accent-tint,var(--sf-accent-soft))))] data-[active=true]:text-[color:var(--sf-selected-fg,var(--sf-accent-text))] data-[active=true]:shadow-[var(--sf-selected-shadow,0_0_transparent)]",
  link: "bg-transparent text-accent-text hover:underline hover:[text-decoration-thickness:1px] hover:underline-offset-2",
  unstyled: "",
  cta:
    "border border-(--sf-cta-border) [background:var(--sf-cta-bg)] text-(color:--sf-cta-fg) shadow-(--sf-cta-shadow) " +
    "[-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] [backdrop-filter:var(--sf-mat-backdrop-control,none)] " +
    "hover:[background:var(--sf-cta-bg-hover)]",
}

/*
 * Control type ramp. md is `--sf-control-text`. sm and lg keep the same offset from the type scale that md has from
 * `--sf-text-sm` (offset = control-text - text-sm): Atlas 16 - 14 = 2 px gives 14 / 16 / 18 (ui-v4 font-size sm / base /
 * lg), WebAlly 13 - 13 = 0 gives 12 / 13 / 14 (unchanged). `--sf-control-text-sm` / `-lg` override the derived values.
 */
const SIZE: Record<ButtonSize, string> = {
  xs: "h-7 px-3 gap-1 text-xs",
  sm: "h-control-sm px-3 gap-1.5 [font-size:var(--sf-control-text-sm,calc(var(--sf-text-xs)_+_var(--sf-control-text,var(--sf-text-sm))_-_var(--sf-text-sm)))]",
  md: "h-control-md px-4 gap-2 [font-size:var(--sf-control-text,var(--sf-text-sm))]",
  lg: "h-control-lg px-5 gap-2 [font-size:var(--sf-control-text-lg,calc(var(--sf-text-base)_+_var(--sf-control-text,var(--sf-text-sm))_-_var(--sf-text-sm)))]",
  xl: "h-[54px] gap-3 pr-6 pl-8 text-[15px]",
  rail: "size-11 text-sm",
  compact:
    "h-[32px] px-[var(--sf-button-px,14px)] gap-[6px] text-[13px] leading-[19.5px]",
  landing: "h-[36px] px-[16px] gap-[6px] text-[14px] leading-[21px]",
  none: "",
}

/** Variants whose aria-pressed / aria-current / data-active state is styled need no extra props. Geometry that is not a size step (aio2): applies when no size is given. */
const VARIANT_GEOMETRY: Partial<Record<ButtonVariant, string>> = {
  chip: "h-[34px] px-4 gap-2 text-xs",
  segment: "h-8 px-3 gap-1.5 text-xs",
  nav: "h-[50px] px-4 gap-3 text-base",
  link: "h-auto px-0 gap-1 text-xs",
}

/** Default shape of the variants that are not the theme's button radius (aio2). */
const VARIANT_SHAPE: Partial<Record<ButtonVariant, string>> = {
  soft: "rounded-pill",
  "destructive-soft": "rounded-pill",
  inverse: "rounded-pill",
  surface: "rounded-pill",
  segment: "rounded-pill",
  chip: "rounded-[var(--sf-radius-chip,0.5rem)]",
  nav: "rounded-[var(--sf-radius-nav-item,1rem)]",
}
const SHAPE: Record<ButtonShape, string> = {
  pill: "rounded-pill",
  rounded: "rounded-[var(--sf-radius-chip,0.5rem)]",
}

/** The CTA keeps its own semibold; every other variant reads the theme's control weight. */
const WEIGHT = (variant: ButtonVariant, size?: ButtonSize) =>
  size === "landing"
    ? "font-medium"
    : variant === "cta"
      ? "font-semibold"
      : variant === "primary"
        ? "[font-weight:var(--sf-fill-weight,var(--sf-weight-control,500))]"
        : "[font-weight:var(--sf-weight-control,500)]"

const BASE_INLINE =
  "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap leading-[var(--sf-control-leading,1.04)]"
/** The cta variant without its border (`borderless`): none, but 1 px `ButtonText` in forced colours. */
const CTA_BORDERLESS =
  "border-0 forced-colors:border forced-colors:border-[color:ButtonText]"
/** The inline layout when the size sets its own line height (compact, landing): the density leading is dropped. */
const BASE_INLINE_OWN_LEADING = BASE_INLINE.replace(
  " leading-[var(--sf-control-leading,1.04)]",
  ""
)
/** The inline layout of a `shrink` button: no `shrink-0`. */
const BASE_INLINE_SHRINK = BASE_INLINE.replace(" shrink-0", "")
const BASE_INLINE_SHRINK_OWN_LEADING = BASE_INLINE_OWN_LEADING.replace(
  " shrink-0",
  ""
)
/** The selected look of `selected="cta"`: SEL-CTA on data-active, aria-pressed and aria-current. */
const SELECTED_CTA = `${SEL_CTA_ACTIVE} ${SEL_CTA_PRESSED} ${SEL_CTA_CURRENT}`
/** Variant prefixes that SEL-CTA owns (the three fragments of SELECTED_CTA). */
const SELECTED_PREFIX =
  /^(data-\[active=true\]|aria-\[current=page\]|aria-pressed):/
/** `variant="chip"` with `pressed`: the pressed chip takes the accent-soft fill, accent text and accent edge. */
const CHIP_SELECTED =
  "aria-pressed:[background:var(--sf-selected-bg,var(--sf-accent-soft))] aria-pressed:text-[color:var(--sf-selected-fg,var(--sf-accent-text))] aria-pressed:[border-color:var(--sf-selected-border,var(--sf-accent))] aria-pressed:shadow-[var(--sf-selected-shadow,0_0_transparent)]"
/** The row layout (P3): block flex, full width, normal leading, start-aligned, wraps. */
const BASE_ROW =
  "flex w-full min-w-0 shrink-0 select-none items-start justify-start text-left whitespace-normal leading-normal"
/** The bare layout (P4b-2, aio2's list row): full-width inline-flex, 16 px gap, centred, wraps, dims on hover. */
const BASE_BARE =
  "inline-flex w-full min-w-0 shrink-0 select-none items-center justify-start gap-4 text-left whitespace-normal leading-normal hover:opacity-80"
/** The row and bare layouts when the size sets its own line height (compact, landing): the layout's leading-normal is dropped. */
const BASE_ROW_OWN_LEADING = BASE_ROW.replace(" leading-normal", "")
const BASE_BARE_OWN_LEADING = BASE_BARE.replace(" leading-normal", "")
const BASE_TAIL =
  "transition-[background-color,border-color,color,box-shadow,opacity] duration-(--sf-duration-fast) ease-sf " +
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
  "[&_svg:where(:not([class*='size-']))]:size-4 [&_svg]:shrink-0"

/**
 * The muted link (P3): grey, darkening to the foreground on hover. P4b-2: colour, hover colour and hover decoration are
 * optional tokens (fallbacks fg-muted, fg, underline); SuprWorks sets aio2's fg-subtle, the brand text and no underline.
 */
const LINK_MUTED =
  "bg-transparent text-[color:var(--sf-link-muted-fg,var(--sf-fg-muted))] hover:text-[color:var(--sf-link-muted-hover-fg,var(--sf-fg))] " +
  "hover:[text-decoration-line:var(--sf-link-muted-decoration,underline)] hover:[text-decoration-thickness:1px] hover:underline-offset-2"

/** Text buttons: the theme's button radius (Atlas pill). */
const BUTTON_RADIUS =
  "rounded-[var(--sf-radius-button,var(--sf-radius-control))]"

export function buttonClassWithRadius(
  variant: ButtonVariant,
  size: ButtonSize | undefined,
  radius: string,
  className?: string,
  /**
   * Icon-only buttons: the xs and xl text-button padding (px-3, pr-6 pl-8) is dropped (cn does not merge, so it would beat
   * `px-0`). `"box"` (P5, pack compositions only): an icon button whose box is the caller's token class, so the size's
   * height and padding classes are dropped at every size (sm's px-3 would widen a 16 px box to 24).
   */
  icon: boolean | "box" = false,
  options: ButtonClassOptions = {}
): string {
  // unstyled: no visual class at all.
  if (variant === "unstyled") return cn(className)
  let sizeClass = size ? SIZE[size] : (VARIANT_GEOMETRY[variant] ?? SIZE.md)
  const row = options.layout === "row" && !icon
  const bare = options.layout === "bare" && !icon
  // P6: the wide md button swaps its px-4 for px-5 (cn does not merge, so the class is replaced, not appended).
  if (
    options.padding === "wide" &&
    !icon &&
    !row &&
    !bare &&
    sizeClass === SIZE.md
  )
    sizeClass = sizeClass.replace(/(^|\s)px-4(?=\s|$)/, "$1px-5")
  const ownBox = size === "compact" || size === "landing"
  if (icon && (size === "xs" || size === "xl" || ownBox || icon === "box"))
    sizeClass = sizeClass.replace(/(^|\s)(px|pr|pl)-\S+/g, "")
  // The icon path emits only its own size-* (ICON_BUTTON_SIZE): the text-button height (xl: 54 px) would win the cascade.
  if (icon && (size === "xl" || ownBox || icon === "box"))
    sizeClass = sizeClass.replace(/(^|\s)h-\S+/g, "")
  // A row grows with its content: no fixed height.
  if (row) sizeClass = `h-auto ${sizeClass.replace(/(^|\s)h-\S+/g, "")}`
  // A bare row keeps only the size's font size: no height, padding or gap of its own (the layout's gap-4 applies).
  if (bare)
    sizeClass = sizeClass.replace(/(^|\s)(h|px|pr|pl|gap)-\S+/g, "").trim()
  let variantClass =
    variant === "link" && options.tone === "muted"
      ? LINK_MUTED
      : variant === "cta" && options.borderless
        ? VARIANT.cta.replace("border border-(--sf-cta-border)", CTA_BORDERLESS)
        : VARIANT[variant]
  // ...and no hover fill or hover opacity of the variant's own: it only dims (the layout's hover:opacity-80).
  if (bare)
    variantClass = variantClass
      .replace(/(^|\s)hover:(bg-|opacity-|\[background:)\S*/g, "")
      .trim()
  const ownLeading = size === "compact" || size === "landing"
  const inline = options.shrink
    ? ownLeading
      ? BASE_INLINE_SHRINK_OWN_LEADING
      : BASE_INLINE_SHRINK
    : ownLeading
      ? BASE_INLINE_OWN_LEADING
      : BASE_INLINE
  // One class per property: when the size owns the leading, no layout emits its own (cn does not merge).
  const layoutClass = bare
    ? ownLeading
      ? BASE_BARE_OWN_LEADING
      : BASE_BARE
    : row
      ? ownLeading
        ? BASE_ROW_OWN_LEADING
        : BASE_ROW
      : inline
  // selected="cta": the variant's own selected-state classes are dropped, so only SEL-CTA styles the selected state.
  if (options.selected === "cta")
    variantClass = variantClass
      .split(/\s+/)
      .filter((t) => !SELECTED_PREFIX.test(t))
      .join(" ")
  return cn(
    layoutClass,
    BASE_TAIL,
    // a bare row has no radius (aio2 rounded-none)
    bare ? undefined : radius,
    WEIGHT(variant, size),
    variantClass,
    options.selected === "cta" ? SELECTED_CTA : undefined,
    variant === "chip" && typeof options.pressed === "boolean"
      ? CHIP_SELECTED
      : undefined,
    sizeClass,
    className
  )
}

/**
 * Pack compositions only (not in the barrels or CONTRACT.md): a variant's inline button class with a geometry that is
 * not a size step, for example the 36 px, 24 px-padded action of `SidebarUpgradeCard size="md"` (aio2 Premium card).
 */
export function buttonClassWithGeometry(
  variant: ButtonVariant,
  geometry: string,
  className?: string
): string {
  return cn(
    BASE_INLINE,
    BASE_TAIL,
    buttonRadius(variant),
    WEIGHT(variant),
    VARIANT[variant],
    geometry,
    className
  )
}

export function buttonRadius(
  variant: ButtonVariant,
  shape?: ButtonShape
): string {
  return shape ? SHAPE[shape] : (VARIANT_SHAPE[variant] ?? BUTTON_RADIUS)
}

/** Shared class list so links and other elements can look like buttons. */
export function buttonClass(
  variant: ButtonVariant = "primary",
  size?: ButtonSize,
  className?: string,
  shape?: ButtonShape,
  options?: ButtonClassOptions
): string {
  return buttonClassWithRadius(
    variant,
    size,
    buttonRadius(variant, shape),
    className,
    false,
    options
  )
}

export const ICON_BUTTON_SIZE: Record<ButtonSize, string> = {
  xs: "size-7",
  sm: "size-control-sm",
  md: "size-control-md",
  lg: "size-control-lg",
  xl: "size-[52px]",
  rail: "",
  compact: "size-[32px]",
  landing: "size-[36px]",
  none: "",
}
