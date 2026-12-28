"use client"
import { Moon, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"

import {
  setAppearance,
  subscribeAppearance,
  type AppearanceOptions,
  type ThemeName,
} from "../lib/appearance"
import { cn } from "../lib/cn"
import { ToggleGroup } from "./toggle-group"

export type { ThemeName }

/** Re-exported for existing imports; defined in lib/appearance (a module without 'use client', safe in server layouts). */
export { themeBootScript } from "../lib/appearance"

// The theme only (no storage reads: getSnapshot runs on every render and every attribute change).
function read(options?: AppearanceOptions): ThemeName {
  return document.documentElement.getAttribute(
    options?.attributes?.theme ?? "data-theme"
  ) === "dark"
    ? "dark"
    : "light"
}

/**
 * Sets the theme on <html> and remembers it (wrapper over setAppearance: instant switch, no colour transitions). Pass
 * the options the app's boot script got, so the same attribute and storage key are written (R-T6a).
 */
export function setTheme(theme: ThemeName, options?: AppearanceOptions) {
  setAppearance({ theme }, options)
}

export interface ThemeToggleProps {
  className?: string
  /**
   * The app's appearance options (the ones its `appearanceBootScript` got), passed to `setAppearance`, so the toggle
   * reads the same attribute and writes the same storage key (e.g. the HRMS app's `suprworks.theme`). Omitted = the
   * defaults (`data-theme`, `sf-theme`), as before.
   */
  options?: AppearanceOptions
  /** The accessible name (default "Dark mode"). An app keeps its existing name, e.g. the HRMS app's "Toggle theme". */
  label?: string
  /** The tooltip (`title`). Default: "Switch to light mode" / "Switch to dark mode" for the action icon. An app keeps its existing one. */
  title?: string
  /**
   * Which glyph the button shows. `action` (default; the original WebAlly topbar, reference
   * `components/dashboard/theme-toggle.tsx`): the theme a click switches to — moon in light, sun in dark — with its
   * cross-fade and rotation (opacity 250 ms, transform 350 ms; instant under reduced motion) and a `title` naming the
   * next state. `state`: the current theme — sun in light, moon in dark (the pre-WP08 look).
   */
  icon?: "state" | "action"
  /**
   * `md` (default): the 40 px control (`size-control-md`) with an 18 px glyph at stroke 2. `xl` (P4b-2): 52 px with a
   * 22 px glyph at stroke 1.6, the aio2 SuprWorks header button.
   */
  size?: "md" | "xl"
  /** `square` (default): the theme's control radius. `pill` (P4b-2): round. */
  shape?: "square" | "pill"
  /**
   * `ghost` (default): transparent, the muted glyph darkening on hover over `surface-2`. `surface` (P4b-2): the
   * surface fill and the foreground glyph, `--sf-hover` on hover, with the Button `surface` border (its width is
   * `--sf-button-surface-border-width`: 1 px, none in SuprWorks). `outline` (P4b-2): a 1 px border and the
   * foreground glyph, `surface-2` on hover.
   */
  variant?: "ghost" | "surface" | "outline"
  /**
   * Accent choices: a swatch radio group (ToggleGroup `appearance="swatch"`) after the button. `swatch` is any CSS
   * colour, a token value or `var(--x)`. Give `accent` (the chosen id) and `onAccentChange`; without `accent` the group
   * keeps its own selection. Undefined = no group, the toggle is the one button as before.
   */
  accents?: { id: string; label: string; swatch: string }[]
  accent?: string
  onAccentChange?: (id: string) => void
  /** The accessible name of the accent group. Default "Accent colour". */
  accentsLabel?: string
  /**
   * A two-option segmented choice, "Side" or "Top" navigation. Shown when `onNavLayoutChange` is given (`navLayout` is
   * the chosen one; without it the group keeps its own selection).
   */
  navLayout?: "side" | "top"
  onNavLayoutChange?: (layout: "side" | "top") => void
  /** The accessible name of the layout group. Default "Navigation layout". */
  navLayoutLabel?: string
}

// The original's inline glyphs (18 px, stroke 2, Lucide-style; its moon path predates lucide-react 1.x's). Size xl
// draws them at 22 px, stroke 1.6 (the aio2 header glyphs).
const GLYPH_SIZE = { md: "size-[18px]", xl: "size-[22px]" } as const
const GLYPH_PX = { md: 18, xl: 22 } as const
const GLYPH_STROKE = { md: 2, xl: 1.6 } as const
const FADE =
  "absolute inset-0 [transition:opacity_250ms_var(--sf-ease),transform_350ms_var(--sf-ease)]"
const SHOWN = "opacity-100 [transform:rotate(0deg)_scale(1)]"

const BOX = { md: "size-control-md", xl: "size-[52px]" } as const
const SHAPE = { square: "rounded-control", pill: "rounded-pill" } as const
const LOOK = {
  ghost: "text-fg-muted hover:bg-surface-2 hover:text-fg",
  surface:
    "bg-surface text-fg border-[length:var(--sf-button-surface-border-width,1px)] border-border hover:bg-hover",
  outline: "border border-border text-fg hover:bg-surface-2",
} as const

interface GlyphProps {
  className: string
  px: number
  stroke: number
}

function SunGlyph({ className, px, stroke }: GlyphProps) {
  return (
    <svg
      className={className}
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-glyph="sun"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

function MoonGlyph({ className, px, stroke }: GlyphProps) {
  return (
    <svg
      className={className}
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-glyph="moon"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

/**
 * Light/dark switch (aria-pressed button with the constant name "Dark mode", the APG toggle-button pattern). Reads
 * <html data-theme> as an external store, so it never disagrees with the boot script.
 */
export function ThemeToggle({
  className,
  icon = "action",
  options,
  label = "Dark mode",
  title,
  size = "md",
  shape = "square",
  variant = "ghost",
  accents,
  accent,
  onAccentChange,
  accentsLabel = "Accent colour",
  navLayout,
  onNavLayoutChange,
  navLayoutLabel = "Navigation layout",
}: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    (cb) => subscribeAppearance(cb, options),
    () => read(options),
    () => options?.defaultTheme ?? ("light" as ThemeName)
  )
  const dark = theme === "dark"
  const action = icon === "action"
  const glyph = {
    px: GLYPH_PX[size],
    stroke: GLYPH_STROKE[size],
  }
  const button = (
    <button
      type="button"
      aria-label={label}
      aria-pressed={dark}
      title={
        title ??
        (action
          ? dark
            ? "Switch to light mode"
            : "Switch to dark mode"
          : undefined)
      }
      data-icon={icon}
      onClick={() => setTheme(dark ? "light" : "dark", options)}
      className={cn(
        BOX[size],
        SHAPE[shape],
        LOOK[variant],
        // shrink-0 (P5, A2-ref): as IconButton, the toggle keeps its box in a tight flex row.
        "inline-flex shrink-0 items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {action ? (
        // data-theme-transition: the glyph cross-fade is the one transition a theme switch keeps (lib/appearance).
        <span
          aria-hidden
          className={cn("relative inline-flex", GLYPH_SIZE[size])}
          data-theme-transition=""
        >
          <SunGlyph
            {...glyph}
            className={cn(
              FADE,
              GLYPH_SIZE[size],
              dark ? SHOWN : "[transform:rotate(90deg)_scale(0.6)] opacity-0"
            )}
          />
          <MoonGlyph
            {...glyph}
            className={cn(
              FADE,
              GLYPH_SIZE[size],
              dark ? "[transform:rotate(-90deg)_scale(0.6)] opacity-0" : SHOWN
            )}
          />
        </span>
      ) : dark ? (
        <Moon
          aria-hidden
          className={GLYPH_SIZE[size]}
          strokeWidth={glyph.stroke}
        />
      ) : (
        <Sun
          aria-hidden
          className={GLYPH_SIZE[size]}
          strokeWidth={glyph.stroke}
        />
      )}
    </button>
  )
  const extras = Boolean(accents?.length) || onNavLayoutChange !== undefined
  if (!extras) return button
  return (
    <div data-slot="theme-controls" className="inline-flex flex-wrap items-center gap-3">
      {button}
      {accents?.length ? (
        <ToggleGroup
          appearance="swatch"
          label={accentsLabel}
          items={accents.map((a) => ({
            value: a.id,
            label: a.label,
            swatch: a.swatch,
            title: a.label,
          }))}
          {...(accent !== undefined ? { value: accent } : { defaultValue: accents[0]?.id })}
          onValueChange={(id) => onAccentChange?.(id)}
        />
      ) : null}
      {onNavLayoutChange ? (
        <ToggleGroup
          size="sm"
          label={navLayoutLabel}
          items={[
            { value: "side", label: "Side" },
            { value: "top", label: "Top" },
          ]}
          {...(navLayout !== undefined ? { value: navLayout } : { defaultValue: "side" })}
          onValueChange={(v) => onNavLayoutChange(v === "top" ? "top" : "side")}
        />
      ) : null}
    </div>
  )
}