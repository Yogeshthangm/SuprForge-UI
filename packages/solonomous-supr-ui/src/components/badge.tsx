import type { HTMLAttributes } from "react"

import { cn } from "../lib/cn"

/** `muted` = quiet status (soft fill, muted text), e.g. WebAlly's draft/archived pills. */
export type BadgeTone =
  | "neutral"
  | "muted"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  // Playzport: `inverse` = the inverse surface with its on-inverse text; `glass` = a translucent surface over photos
  // (the theme's --sf-mat-backdrop blurs what is behind it; flat themes get a 80 % surface with no blur).
  | "inverse"
  | "glass"
/** `cta` = the WebAlly glass CTA fill from the `--sf-cta-*` tokens (e.g. the "Published" pill); tone is ignored. */
export type BadgeVariant = "soft" | "solid" | "outline" | "cta" | "dashed"
/**
 * `caps` = WebAlly status pill geometry (9px uppercase, 0.04em tracking); `md` = the default chip; `lg` = the md chip
 * 4 px taller (SuprWorks' 28 px pill), height from the optional `--sf-badge-h-lg` token.
 */
export type BadgeSize =
  | "md"
  | "caps"
  | "lg"
  // Atlas Glass opt-ins. `status` = the caps look with line height 1.5 and no border (a 1 px CanvasText border in forced
  // colours). `flag` = a plain inline-block label (pair it with `variant="dashed"`): 11 px, 1 px 8 px padding (token
  // `--sf-badge-flag-px`), no height or gap; margins and vertical alignment stay with the caller. `count` = the 16 px
  // count pill (10 px bold, no border; with `cta` a page-colour ring around the CTA shadow).
  | "status"
  | "flag"
  | "count"

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  variant?: BadgeVariant
  size?: BadgeSize
}

/*
 * Atlas fidelity (A09; ui-v4 `.ui-v4-badge--variant-subtle`, size sm): one chip fill for every tone with the tone's
 * AA-safe text colour, semibold, line-height 1, 18 px tall. Each value is read from a token whose fallback is the V1
 * value, so a theme that does not set the token renders exactly as before (WebAlly keeps its tinted soft fills and its
 * 20 px chip):
 *   --sf-badge-soft-bg   soft fill of every tone (Atlas: var(--sf-chip)); fallback = the tone's own soft fill
 *   --sf-badge-h         md height (Atlas: 18px); fallback = h-5
 *   --sf-badge-leading   md line-height (Atlas: 1); fallback = Tailwind's text-xs line-height (1.333)
 *   --sf-badge-weight    md weight; fallback = --sf-weight-control (Atlas 600 = ui-v4 semibold, WebAlly 500)
 * Text stays on the contract-v2 `--sf-{tone}-text` tokens, which the theme engine checks against the fills.
 *
 * P4b-1 (the ui-v1 SuprWorks pills, components/badge.tsx tone pills `h-6 px-2.5 border-0`; neutral a light grey fill with dark grey text),
 * each optional token falling back to the class before it:
 *   --sf-badge-px                   md side padding (fallback 2 spacing steps = px-2)
 *   --sf-badge-border               border width of the md and lg pills (fallback 1px); outline and caps keep `border`
 *   --sf-badge-neutral-bg / -fg     soft neutral fill and text (fallback the soft fill above / fg)
 *   --sf-badge-muted-bg / -fg       soft muted fill and text (fallback the soft fill above / fg-muted)
 * `w-fit` (ui-v1 base): a pill in a flex column keeps its own width instead of stretching.
 */
const INVERSE =
  "bg-[var(--sf-inverse,var(--sf-fg))] text-[color:var(--sf-on-inverse,var(--sf-bg))]"
const GLASS =
  "bg-[color-mix(in_oklab,var(--sf-surface)_80%,transparent)] text-fg [-webkit-backdrop-filter:var(--sf-mat-backdrop,none)] [backdrop-filter:var(--sf-mat-backdrop,none)]"
const SOFT: Record<BadgeTone, string> = {
  inverse: INVERSE,
  glass: GLASS,
  neutral:
    "bg-[var(--sf-badge-neutral-bg,var(--sf-badge-soft-bg,var(--sf-surface-3)))] text-[color:var(--sf-badge-neutral-fg,var(--sf-fg))]",
  muted:
    "bg-[var(--sf-badge-muted-bg,var(--sf-badge-soft-bg,var(--sf-surface-3)))] text-[color:var(--sf-badge-muted-fg,var(--sf-fg-muted))]",
  accent: "bg-[var(--sf-badge-soft-bg,var(--sf-accent-soft))] text-accent-text",
  success:
    "bg-[var(--sf-badge-soft-bg,var(--sf-success-soft))] text-success-text",
  warning:
    "bg-[var(--sf-badge-soft-bg,var(--sf-warning-soft))] text-warning-text",
  danger: "bg-[var(--sf-badge-soft-bg,var(--sf-danger-soft))] text-danger-text",
  info: "bg-[var(--sf-badge-soft-bg,var(--sf-info-soft))] text-info-text",
}
const SOLID: Record<BadgeTone, string> = {
  inverse: INVERSE,
  glass: GLASS,
  neutral: "bg-fg text-bg",
  muted: "bg-surface-3 text-fg-muted",
  accent: "bg-fill text-on-fill",
  success: "bg-success text-on-success",
  warning: "bg-warning text-on-warning",
  danger: "bg-danger text-on-danger",
  info: "bg-info text-on-info",
}
const OUTLINE: Record<BadgeTone, string> = {
  inverse: "border-[var(--sf-inverse,var(--sf-fg))] text-fg",
  glass: "border-border text-fg",
  neutral: "border-border text-fg-muted",
  muted: "border-border text-fg-muted",
  accent: "border-accent text-accent-text",
  success: "border-success text-success-text",
  warning: "border-warning text-warning-text",
  danger: "border-danger text-danger-text",
  info: "border-info text-info-text",
}
const CTA =
  "[background:var(--sf-cta-bg)] text-(color:--sf-cta-fg) shadow-(--sf-cta-shadow)"
/** The count pill's cta: a ring in the page colour around the CTA shadow. */
const CTA_COUNT =
  "[background:var(--sf-cta-bg)] text-(color:--sf-cta-fg) shadow-[0_0_0_2px_var(--sf-bg),var(--sf-cta-shadow)]"
/** The dashed flag (`variant="dashed"`): transparent, a 1 px dashed strong border, muted text. */
const DASHED = "bg-transparent border-border-strong text-fg-muted"
/** `size="status"` border: none, but 1 px CanvasText in forced colours. */
const STATUS_BORDER =
  "border-0 forced-colors:border forced-colors:border-[color:CanvasText]"

const SIZE: Record<BadgeSize, string> = {
  md:
    "h-[var(--sf-badge-h,calc(var(--spacing)*5))] px-[var(--sf-badge-px,calc(var(--spacing)*2))] text-xs leading-[var(--sf-badge-leading,calc(1/0.75))] " +
    "[font-weight:var(--sf-badge-weight,var(--sf-weight-control,500))]",
  lg:
    "h-[var(--sf-badge-h-lg,calc(var(--sf-badge-h,calc(var(--spacing)*5))+4px))] px-3 text-xs leading-[var(--sf-badge-leading,calc(1/0.75))] " +
    "[font-weight:var(--sf-badge-weight,var(--sf-weight-control,500))]",
  caps: "px-2 py-[3px] text-[9px] font-semibold uppercase leading-none tracking-[0.04em]",
  status:
    "px-2 py-[3px] text-[9px] font-semibold uppercase leading-[1.5] tracking-[0.04em]",
  flag: "inline-block py-px px-[var(--sf-badge-flag-px,8px)] text-[11px] leading-[1.4] font-normal",
  count:
    "h-4 min-w-4 px-1 justify-center text-[10px] font-bold leading-4 tracking-[-0.01em]",
}

/** Small label that marks a status or a category in a semantic tone, filled soft, solid, outline or with the CTA fill. */
export function Badge({
  tone = "neutral",
  variant = "soft",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  const palette =
    variant === "cta"
      ? size === "count"
        ? CTA_COUNT
        : CTA
      : variant === "dashed"
        ? DASHED
        : (variant === "solid"
            ? SOLID
            : variant === "outline"
              ? OUTLINE
              : SOFT)[tone]
  const flat = size === "status" || size === "count"
  const border =
    size === "status"
      ? STATUS_BORDER
      : size === "count"
        ? "border-0"
        : variant === "dashed"
          ? "border border-dashed"
          : variant === "outline" || size === "caps"
            ? "border"
            : "border-[length:var(--sf-badge-border,1px)]"
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      data-variant={variant}
      className={cn(
        size === "flag"
          ? "rounded-pill"
          : "rounded-pill inline-flex w-fit shrink-0 items-center gap-1",
        border,
        flat || variant === "dashed"
          ? "whitespace-nowrap"
          : "border-transparent whitespace-nowrap",
        SIZE[size],
        palette,
        variant === "outline" && "bg-transparent",
        className
      )}
      {...props}
    />
  )
}
