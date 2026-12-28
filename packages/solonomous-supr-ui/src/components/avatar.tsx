"use client"

import { Avatar as BaseAvatar } from "@base-ui/react/avatar"

import { cn } from "../lib/cn"

export interface AvatarProps {
  name: string
  src?: string
  /** Shown instead of the initials computed from `name` (a contract's own `avatarInitials`). Empty = computed. The accessible name stays `name`. */
  initials?: string
  /** `2xl` = 48 px, `3xl` = 64 px, `4xl` = 72 px (spacing scale: size-12, size-16, size-18). */
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "pill"
  /**
   * Hide the avatar from assistive technology. Use it when the person's name is already visible or announced next to
   * the avatar (a table cell with the name, an activity row), so it is not announced twice.
   *
   * Inside a control (a user-menu button) keep the avatar named and give the control no `aria-label`: the control is
   * then named by the person ("Priya Raman", menu button) and the initials are presentational, which passes WCAG 2.5.3.
   * An `aria-label` such as "Open user menu" around visible initials fails 2.5.3 whether or not the avatar is decorative
   * (axe label-content-name-mismatch, verified in the flat app).
   */
  decorative?: boolean
  /** Portrait treatment: the `--sf-avatar` fill (fallback surface-3) and the grayscale filter. */
  grayscale?: boolean
  /**
   * Initials look. `accent` (default): the pale-accent circle with accent text. `neutral`: the quiet grey circle of the
   * old ui-v1 HRMS lists (surface-2 fill, fg-muted initials, regular weight, the ui-v1 initials size: 12 px at sm, 14 px
   * from md). `cta`: the CTA fill, shadow and text colour from the `--sf-cta-*` tokens, with the control backdrop.
   * `size="pill"` is the 32 px fixed 13 px bold pill that goes with it.
   */
  tone?: "accent" | "neutral" | "cta"
  className?: string
}

const SIZE = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-[42px] text-sm",
  "2xl": "size-12 text-base",
  "3xl": "size-16 text-xl",
  "4xl": "size-18 text-2xl",
  pill: "size-[32px] text-[13px] font-bold leading-[19.5px]",
} as const
/** ui-v1 avatar fallback `text-sm`, `group-data-[size=sm]:text-xs`. */
const NEUTRAL_SIZE = {
  sm: "size-6 text-xs",
  md: "size-8 text-sm",
  lg: "size-10 text-sm",
  xl: "size-[42px] text-sm",
  "2xl": "size-12 text-base",
  "3xl": "size-16 text-xl",
  "4xl": "size-18 text-2xl",
  pill: "size-[32px] text-[13px] font-bold leading-[19.5px]",
} as const
const shape = (weight: string) =>
  `rounded-pill inline-flex shrink-0 items-center justify-center overflow-hidden leading-none ${weight} select-none`
/** The pill size sets its own weight and line height, so the shared ones are left out of its shape. */
const PILL_SHAPE =
  "rounded-pill inline-flex shrink-0 items-center justify-center overflow-hidden select-none"
const CTA_TONE =
  "[background:var(--sf-cta-bg)] shadow-(--sf-cta-shadow) text-(color:--sf-cta-fg) [-webkit-backdrop-filter:var(--sf-mat-backdrop-control,none)] [backdrop-filter:var(--sf-mat-backdrop-control,none)]"
const ACCENT =
  "bg-surface text-accent-text bg-[linear-gradient(var(--sf-accent-soft),var(--sf-accent-soft))]"
/** ui-v1 `bg-muted text-muted-foreground` on pack roles every theme gates (fg-muted on surface-2, 1.4.3). */
const NEUTRAL = "bg-surface-2 text-fg-muted"

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  // Array.from splits by code point, so a letter outside the basic plane stays whole.
  const letter = (word: string | undefined) => Array.from(word ?? "")[0] ?? ""
  const first = letter(parts[0])
  const last = parts.length > 1 ? letter(parts[parts.length - 1]) : ""
  return (first + last).toUpperCase() || "?"
}

/**
 * Initials contrast: the text is the AA-safe `--sf-accent-text` and the fill is `--sf-accent-soft` painted over an opaque
 * `--sf-surface`. A theme whose soft fill is translucent (WebAlly glass: 15 % accent) would otherwise let whatever sits
 * behind the avatar decide the contrast; over the surface it is the pair the theme engine gates (accent-text on
 * accent-soft over surface). Opaque soft fills (Atlas) paint exactly as before.
 *
 * Semantics: one image named by `name` (`role="img"` + `aria-label`; its children, initials or photo, are presentational),
 * or nothing at all when `decorative`.
 */
export function Avatar({
  name,
  src,
  initials: initialsOverride,
  size = "md",
  decorative = false,
  grayscale = false,
  tone = "accent",
  className,
}: AvatarProps) {
  const neutral = tone === "neutral"
  const cta = tone === "cta"
  return (
    <BaseAvatar.Root
      data-slot="avatar"
      {...(neutral || cta ? { "data-tone": tone } : {})}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        size === "pill"
          ? PILL_SHAPE
          : shape(neutral ? "font-normal" : "font-semibold"),
        // SW-4: grayscale replaces the tone's fill instead of stacking a second background colour on it.
        grayscale
          ? "bg-[color:var(--sf-avatar,var(--sf-surface-3))] bg-none grayscale " +
              (neutral ? "text-fg-muted" : "text-accent-text")
          : cta
            ? CTA_TONE
            : neutral
              ? NEUTRAL
              : ACCENT,
        (neutral ? NEUTRAL_SIZE : SIZE)[size],
        className
      )}
    >
      {src ? (
        <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />
      ) : null}
      <BaseAvatar.Fallback aria-hidden="true">
        {initialsOverride || initials(name)}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}
